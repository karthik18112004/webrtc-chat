'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Socket } from 'socket.io-client';
import { useRouter } from 'next/navigation';
import { getSocket, disconnectSocket } from '@/lib/socket';
import { useUserMedia } from '@/hooks/useUserMedia';
import { ChatMessage, ConnectionStatus } from '@/types';
import { LocalVideo } from './LocalVideo';
import { RemoteVideo } from './RemoteVideo';
import { ControlBar } from './ControlBar';
import { ChatPanel } from './ChatPanel';
import { StatusIndicator } from './StatusIndicator';

interface VideoRoomProps {
  roomId: string;
}

const STUN_SERVER = process.env.NEXT_PUBLIC_STUN_SERVER || 'stun:stun.l.google.com:19302';
const RTC_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: STUN_SERVER }, { urls: 'stun:stun1.l.google.com:19302' }],
};

export function VideoRoom({ roomId }: VideoRoomProps) {
  const router = useRouter();
  const socketRef = useRef<Socket | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const connectedPeersRef = useRef<Set<string>>(new Set());
  const localStreamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<ConnectionStatus>('waiting');
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map());
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [participantCount, setParticipantCount] = useState(0);

  const { localStream, isMuted, isCameraOff, mediaError, startMedia, stopMedia, toggleMic, toggleCamera } =
    useUserMedia();

  useEffect(() => {
    localStreamRef.current = localStream;
  }, [localStream]);

  const updateStatus = useCallback(() => {
    const connected = connectedPeersRef.current.size;
    const total = peerConnectionsRef.current.size;
    if (connected > 0) {
      setStatus('connected');
      setParticipantCount(connected);
    } else if (total > 0) {
      setStatus('connecting');
    } else {
      setStatus('waiting');
    }
  }, []);

  const createPeerConnection = useCallback(
    (peerId: string): RTCPeerConnection => {
      const existing = peerConnectionsRef.current.get(peerId);
      if (existing) existing.close();

      const pc = new RTCPeerConnection(RTC_CONFIG);
      const stream = localStreamRef.current;
      if (stream) stream.getTracks().forEach((t) => pc.addTrack(t, stream));

      pc.ontrack = ({ streams: [remoteStream] }) => {
        setRemoteStreams((prev) => new Map(prev).set(peerId, remoteStream));
      };

      pc.onicecandidate = ({ candidate }) => {
        if (candidate && socketRef.current) {
          socketRef.current.emit('ice-candidate', { to: peerId, candidate });
        }
      };

      pc.onconnectionstatechange = () => {
        const state = pc.connectionState;
        console.log(`[WebRTC] ${peerId}: ${state}`);
        if (state === 'connected') {
          connectedPeersRef.current.add(peerId);
          updateStatus();
        } else if (state === 'disconnected' || state === 'failed' || state === 'closed') {
          connectedPeersRef.current.delete(peerId);
          updateStatus();
        } else if (state === 'connecting') {
          setStatus('connecting');
        }
      };

      peerConnectionsRef.current.set(peerId, pc);
      return pc;
    },
    [updateStatus]
  );

  const initiateCall = useCallback(
    async (peerId: string) => {
      if (!socketRef.current) return;
      setStatus('connecting');
      const pc = createPeerConnection(peerId);
      const offer = await pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true });
      await pc.setLocalDescription(offer);
      socketRef.current.emit('offer', { to: peerId, offer });
    },
    [createPeerConnection]
  );

  const handleOffer = useCallback(
    async (peerId: string, offer: any) => {
      if (!socketRef.current) return;
      setStatus('connecting');
      const pc = createPeerConnection(peerId);
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socketRef.current.emit('answer', { to: peerId, answer });
    },
    [createPeerConnection]
  );

  const handleAnswer = useCallback(async (peerId: string, answer: any) => {
    const pc = peerConnectionsRef.current.get(peerId);
    if (pc) await pc.setRemoteDescription(new RTCSessionDescription(answer));
  }, []);

  const handleIceCandidate = useCallback(async (peerId: string, candidate: any) => {
    const pc = peerConnectionsRef.current.get(peerId);
    if (pc) {
      try { await pc.addIceCandidate(new RTCIceCandidate(candidate)); }
      catch (e) { console.error('[ICE]', e); }
    }
  }, []);

  const removePeer = useCallback((peerId: string) => {
    const pc = peerConnectionsRef.current.get(peerId);
    if (pc) { pc.close(); peerConnectionsRef.current.delete(peerId); }
    connectedPeersRef.current.delete(peerId);
    setRemoteStreams((prev) => { const m = new Map(prev); m.delete(peerId); return m; });
    updateStatus();
  }, [updateStatus]);

  const closeAll = useCallback(() => {
    peerConnectionsRef.current.forEach((pc) => pc.close());
    peerConnectionsRef.current.clear();
    connectedPeersRef.current.clear();
    setRemoteStreams(new Map());
  }, []);

  useEffect(() => {
    let cleanup: (() => void) | undefined;

    const init = async () => {
      await startMedia();
      const socket = getSocket();
      socketRef.current = socket;

      const onConnect = () => {
        console.log('[Socket] Connected:', socket.id);
        socket.emit('join-room', roomId);
      };
      const onExistingPeers = (peers: string[]) => {
        console.log('[Socket] Existing peers:', peers);
        peers.forEach((id) => initiateCall(id));
      };
      const onPeerJoined = () => setStatus('connecting');
      const onOffer = ({ from, offer }: { from: string; offer: any }) =>
        handleOffer(from, offer);
      const onAnswer = ({ from, answer }: { from: string; answer: any }) =>
        handleAnswer(from, answer);
      const onIce = ({ from, candidate }: { from: string; candidate: any }) =>
        handleIceCandidate(from, candidate);
      const onPeerDisconnected = (peerId: string) => removePeer(peerId);
      const onChatMessage = (data: { from: string; message: string; senderName: string; timestamp: number }) => {
        setChatMessages((prev) => [
          ...prev,
          { id: `${data.from}-${data.timestamp}`, from: data.from, senderName: data.senderName,
            message: data.message, timestamp: data.timestamp, isLocal: false },
        ]);
      };

      socket.on('connect', onConnect);
      socket.on('existing-peers', onExistingPeers);
      socket.on('peer-joined', onPeerJoined);
      socket.on('offer', onOffer);
      socket.on('answer', onAnswer);
      socket.on('ice-candidate', onIce);
      socket.on('peer-disconnected', onPeerDisconnected);
      socket.on('chat-message', onChatMessage);

      if (socket.connected) socket.emit('join-room', roomId);

      cleanup = () => {
        socket.off('connect', onConnect);
        socket.off('existing-peers', onExistingPeers);
        socket.off('peer-joined', onPeerJoined);
        socket.off('offer', onOffer);
        socket.off('answer', onAnswer);
        socket.off('ice-candidate', onIce);
        socket.off('peer-disconnected', onPeerDisconnected);
        socket.off('chat-message', onChatMessage);
      };
    };

    init();
    return () => cleanup?.();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  const handleHangup = useCallback(() => {
    closeAll();
    stopMedia();
    disconnectSocket();
    router.push('/');
  }, [closeAll, stopMedia, router]);

  const handleSendMessage = useCallback((message: string) => {
    const socket = socketRef.current;
    if (!socket || !message.trim()) return;
    const msg: ChatMessage = {
      id: `local-${Date.now()}`, from: socket.id || 'me', senderName: 'You',
      message: message.trim(), timestamp: Date.now(), isLocal: true,
    };
    setChatMessages((prev) => [...prev, msg]);
    socket.emit('chat-message', { roomId, message: message.trim(), senderName: 'User' });
  }, [roomId]);

  if (mediaError) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <div className="text-center max-w-md p-8">
          <div className="text-warn text-5xl mb-6">⚠</div>
          <h2 className="text-text-primary text-xl font-semibold mb-3">Media Access Error</h2>
          <p className="text-text-secondary mb-6">{mediaError}</p>
          <button onClick={() => router.push('/')} className="px-6 py-3 bg-signal text-void font-semibold rounded-lg hover:bg-signal/80 transition-colors">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-void flex flex-col overflow-hidden">
      <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-void/80 backdrop-blur-sm z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-signal animate-pulse-slow" />
          <span className="font-mono text-text-secondary text-sm tracking-widest uppercase">SIGNAL</span>
          <span className="font-mono text-border text-sm">/</span>
          <span className="font-mono text-signal text-sm">{roomId.slice(0, 8)}</span>
        </div>
        <StatusIndicator status={status} participantCount={participantCount} />
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 flex flex-col relative overflow-hidden">
          <div
            data-test-id="remote-video-container"
            className={`flex-1 p-3 overflow-hidden ${
              remoteStreams.size === 0 ? 'flex items-center justify-center'
              : remoteStreams.size === 1 ? 'flex'
              : remoteStreams.size <= 3 ? 'grid grid-cols-2 gap-2'
              : 'grid grid-cols-2 grid-rows-2 gap-2'
            }`}
          >
            {remoteStreams.size === 0 ? (
              <div className="flex flex-col items-center justify-center text-center p-8 animate-fade-in">
                <div className="relative w-24 h-24 rounded-full border border-border flex items-center justify-center mb-6">
                  <svg className="w-10 h-10 text-border" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.36a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <div className="absolute inset-0 rounded-full border border-signal/20 animate-ping" style={{ animationDuration: '3s' }} />
                </div>
                <p className="text-text-secondary text-sm mb-1">Waiting for participants</p>
                <p className="text-text-secondary/50 text-xs mb-4 font-mono">Share this room to invite others</p>
                <button
                  onClick={() => navigator.clipboard.writeText(window.location.href)}
                  className="px-4 py-2 text-xs font-mono text-signal border border-signal/30 rounded-lg hover:bg-signal/10 transition-colors"
                >
                  Copy Invite Link
                </button>
              </div>
            ) : (
              Array.from(remoteStreams.entries()).map(([peerId, stream]) => (
                <RemoteVideo key={peerId} peerId={peerId} stream={stream} />
              ))
            )}
          </div>

          <div className="absolute bottom-20 right-4 z-20">
            <LocalVideo stream={localStream} isMuted={isMuted} isCameraOff={isCameraOff} />
          </div>

          <div className="shrink-0">
            <ControlBar isMuted={isMuted} isCameraOff={isCameraOff} onToggleMic={toggleMic} onToggleCamera={toggleCamera} onHangup={handleHangup} />
          </div>
        </div>

        <ChatPanel messages={chatMessages} onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
}
