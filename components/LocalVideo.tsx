'use client';

import { useEffect, useRef } from 'react';

interface LocalVideoProps {
  stream: MediaStream | null;
  isMuted: boolean;
  isCameraOff: boolean;
}

export function LocalVideo({ stream, isMuted, isCameraOff }: LocalVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="relative w-44 h-32 rounded-xl overflow-hidden border-2 border-border bg-muted shadow-2xl shadow-black/50 group">
      {isCameraOff ? (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <svg className="w-8 h-8 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        </div>
      ) : (
        <video
          data-test-id="local-video"
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover scale-x-[-1]"
        />
      )}
      
      {/* Overlay labels */}
      <div className="absolute bottom-1 left-1 flex items-center gap-1">
        <span className="text-[10px] font-mono text-white/70 bg-black/40 px-1.5 py-0.5 rounded">
          You
        </span>
        {isMuted && (
          <span className="w-4 h-4 flex items-center justify-center bg-warn/90 rounded-full">
            <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5.98 5.99zM4.27 3L3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z"/>
            </svg>
          </span>
        )}
      </div>
    </div>
  );
}
