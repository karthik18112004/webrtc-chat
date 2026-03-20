export type ConnectionStatus = 'idle' | 'waiting' | 'connecting' | 'connected';

export interface PeerConnection {
  peerId: string;
  connection: RTCPeerConnection;
  stream?: MediaStream;
}

export interface ChatMessage {
  id: string;
  from: string;
  senderName: string;
  message: string;
  timestamp: number;
  isLocal: boolean;
}

export interface SignalingEvents {
  'join-room': (roomId: string) => void;
  'offer': (data: { to: string; offer: any }) => void;
  'answer': (data: { to: string; answer: any }) => void;
  'ice-candidate': (data: { to: string; candidate: any }) => void;
  'chat-message': (data: { roomId: string; message: string; senderName: string }) => void;
}
