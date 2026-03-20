'use client';

import { ConnectionStatus } from '@/types';

interface StatusIndicatorProps {
  status: ConnectionStatus;
  participantCount: number;
}

export function StatusIndicator({ status, participantCount }: StatusIndicatorProps) {
  return (
    <div className="flex items-center gap-2">
      {/* Waiting */}
      <div
        data-test-id="status-waiting"
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono transition-all duration-300 ${
          status === 'waiting'
            ? 'opacity-100 border-border bg-muted text-text-secondary'
            : 'opacity-0 absolute pointer-events-none'
        }`}
      >
        <div className="w-1.5 h-1.5 rounded-full bg-text-secondary animate-pulse" />
        Waiting for others
      </div>

      {/* Connecting */}
      <div
        data-test-id="status-connecting"
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono transition-all duration-300 ${
          status === 'connecting'
            ? 'opacity-100 border-pulse/50 bg-pulse/10 text-pulse'
            : 'opacity-0 absolute pointer-events-none'
        }`}
      >
        <div className="w-1.5 h-1.5 rounded-full bg-pulse animate-ping" />
        Connecting...
      </div>

      {/* Connected */}
      <div
        data-test-id="status-connected"
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono transition-all duration-300 ${
          status === 'connected'
            ? 'opacity-100 border-signal/50 bg-signal/10 text-signal'
            : 'opacity-0 absolute pointer-events-none'
        }`}
      >
        <div className="w-1.5 h-1.5 rounded-full bg-signal animate-pulse-slow" />
        Connected · {participantCount} peers
      </div>
    </div>
  );
}
