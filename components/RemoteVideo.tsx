'use client';

import { useEffect, useRef, useState } from 'react';

interface RemoteVideoProps {
  peerId: string;
  stream: MediaStream;
}

export function RemoteVideo({ peerId, stream }: RemoteVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="relative rounded-xl overflow-hidden bg-muted border border-border w-full h-full min-h-[200px] animate-fade-in">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="w-full h-full object-cover"
        onPlaying={() => setIsPlaying(true)}
      />
      
      {/* Loading state */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-2 border-signal/30 border-t-signal rounded-full animate-spin" />
            <span className="text-xs font-mono text-text-secondary">Connecting stream...</span>
          </div>
        </div>
      )}

      {/* Peer label */}
      <div className="absolute bottom-2 left-2">
        <span className="text-[11px] font-mono text-white/70 bg-black/50 px-2 py-1 rounded backdrop-blur-sm">
          {peerId.slice(0, 8)}
        </span>
      </div>

      {/* Connection indicator */}
      <div className="absolute top-2 right-2">
        <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-signal animate-pulse-slow' : 'bg-warn'}`} />
      </div>
    </div>
  );
}
