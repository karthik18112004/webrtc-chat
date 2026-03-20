'use client';

import { useRef, useCallback } from 'react';
import { Socket } from 'socket.io-client';

const STUN_SERVER = process.env.NEXT_PUBLIC_STUN_SERVER || 'stun:stun.l.google.com:19302';

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: STUN_SERVER },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

export function usePeerConnections(
  socket: Socket | null,
  localStream: MediaStream | null,
  onRemoteStream: (peerId: string, stream: MediaStream) => void,
  onPeerDisconnected: (peerId: string) => void,
  onStatusChange: (status: 'waiting' | 'connecting' | 'connected') => void,
) {
  const peerConnections = useRef<Map<string, RTCPeerConnection>>(new Map());
  const connectedPeers = useRef<Set<string>>(new Set());

  const updateStatus = useCallback(() => {
    const count = connectedPeers.current.size;
    if (count === 0) {
      if (peerConnections.current.size === 0) {
        onStatusChange('waiting');
      } else {
        onStatusChange('connecting');
      }
    } else {
      onStatusChange('connected');
    }
  }, [onStatusChange]);

  const createPeerConnection = useCallback(
    (peerId: string): RTCPeerConnection => {
      const pc = new RTCPeerConnection(RTC_CONFIG);

      // Add local tracks
      if (localStream) {
        localStream.getTracks().forEach((track) => {
          pc.addTrack(track, localStream);
        });
      }

      // Handle remote stream
      pc.ontrack = (event) => {
        const [remoteStream] = event.streams;
        onRemoteStream(peerId, remoteStream);
      };

      // Trickle ICE
      pc.onicecandidate = (event) => {
        if (event.candidate && socket) {
          socket.emit('ice-candidate', {
            to: peerId,
            candidate: event.candidate,
          });
        }
      };

      // Connection state changes
      pc.onconnectionstatechange = () => {
        console.log(`[WebRTC] ${peerId} state: ${pc.connectionState}`);
        if (pc.connectionState === 'connected') {
          connectedPeers.current.add(peerId);
          updateStatus();
        } else if (
          pc.connectionState === 'disconnected' ||
          pc.connectionState === 'failed' ||
          pc.connectionState === 'closed'
        ) {
          connectedPeers.current.delete(peerId);
          updateStatus();
        } else if (pc.connectionState === 'connecting') {
          onStatusChange('connecting');
        }
      };

      pc.onsignalingstatechange = () => {
        console.log(`[WebRTC] ${peerId} signaling: ${pc.signalingState}`);
      };

      peerConnections.current.set(peerId, pc);
      return pc;
    },
    [localStream, socket, onRemoteStream, updateStatus, onStatusChange]
  );

  const initiateCall = useCallback(
    async (peerId: string) => {
      if (!socket) return;
      console.log(`[WebRTC] Initiating call to ${peerId}`);
      onStatusChange('connecting');

      const pc = createPeerConnection(peerId);
      const offer = await pc.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      });
      await pc.setLocalDescription(offer);

      socket.emit('offer', { to: peerId, offer });
    },
    [socket, createPeerConnection, onStatusChange]
  );

  const handleOffer = useCallback(
    async (peerId: string, offer: any) => {
      if (!socket) return;
      console.log(`[WebRTC] Received offer from ${peerId}`);
      onStatusChange('connecting');

      const pc = createPeerConnection(peerId);
      await pc.setRemoteDescription(new RTCSessionDescription(offer));

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socket.emit('answer', { to: peerId, answer });
    },
    [socket, createPeerConnection, onStatusChange]
  );

  const handleAnswer = useCallback(
    async (peerId: string, answer: any) => {
      const pc = peerConnections.current.get(peerId);
      if (!pc) return;
      console.log(`[WebRTC] Received answer from ${peerId}`);
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
    },
    []
  );

  const handleIceCandidate = useCallback(
    async (peerId: string, candidate: any) => {
      const pc = peerConnections.current.get(peerId);
      if (!pc) return;
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (err) {
        console.error('[WebRTC] Failed to add ICE candidate:', err);
      }
    },
    []
  );

  const removePeer = useCallback(
    (peerId: string) => {
      const pc = peerConnections.current.get(peerId);
      if (pc) {
        pc.close();
        peerConnections.current.delete(peerId);
      }
      connectedPeers.current.delete(peerId);
      onPeerDisconnected(peerId);
      updateStatus();
    },
    [onPeerDisconnected, updateStatus]
  );

  const closeAll = useCallback(() => {
    peerConnections.current.forEach((pc) => pc.close());
    peerConnections.current.clear();
    connectedPeers.current.clear();
  }, []);

  return {
    initiateCall,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    removePeer,
    closeAll,
    peerConnections: peerConnections.current,
  };
}
