'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

function generateRoomId(): string {
  return crypto.randomUUID();
}

export default function HomePage() {
  const router = useRouter();
  const [joinInput, setJoinInput] = useState('');
  const [error, setError] = useState('');

  const handleCreate = () => {
    const roomId = generateRoomId();
    router.push(`/room/${roomId}`);
  };

  const handleJoin = () => {
    const trimmed = joinInput.trim();
    if (!trimmed) {
      setError('Please enter a room ID or link');
      return;
    }

    // Extract UUID from full URL if pasted
    const uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
    const match = trimmed.match(uuidRegex);
    if (match) {
      router.push(`/room/${match[0]}`);
    } else {
      setError('Invalid room ID format');
    }
  };

  return (
    <main className="min-h-screen bg-void flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 255, 136, 0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 255, 136, 0.5) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-signal/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] rounded-full bg-pulse/5 blur-[80px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-md animate-slide-up">
        {/* Logo / Title */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 mb-6">
            <div className="w-3 h-3 rounded-full bg-signal animate-glow" />
            <span className="font-mono text-text-secondary text-xs tracking-[0.3em] uppercase">
              Live
            </span>
          </div>
          <h1
            className="text-5xl font-bold text-text-primary mb-3 leading-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            SIGNAL
          </h1>
          <p className="text-text-secondary text-sm font-mono">
            Peer-to-peer video communication
          </p>
        </div>

        {/* Card */}
        <div className="bg-muted/60 backdrop-blur-sm border border-border rounded-2xl p-8 shadow-2xl shadow-black/50">
          {/* Create room */}
          <button
            onClick={handleCreate}
            className="w-full py-4 rounded-xl bg-signal text-void font-bold text-sm tracking-wider uppercase hover:bg-signal/90 active:scale-[0.98] transition-all duration-150 shadow-lg shadow-signal/20 mb-6"
          >
            Create New Room
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-border" />
            <span className="text-text-secondary text-xs font-mono">or join</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Join room */}
          <div className="space-y-3">
            <div className={`flex rounded-xl border overflow-hidden transition-colors ${
              error ? 'border-warn/50' : 'border-border focus-within:border-pulse/50'
            }`}>
              <input
                type="text"
                value={joinInput}
                onChange={(e) => { setJoinInput(e.target.value); setError(''); }}
                onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                placeholder="Room ID or link..."
                className="flex-1 bg-void text-text-primary text-sm px-4 py-3 outline-none placeholder:text-text-secondary/40 font-mono"
              />
              <button
                onClick={handleJoin}
                className="px-4 bg-void border-l border-border text-text-secondary hover:text-pulse hover:bg-muted transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </button>
            </div>
            {error && (
              <p className="text-warn text-xs font-mono">{error}</p>
            )}
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-8 text-center space-y-2">
          <p className="text-text-secondary/50 text-xs font-mono">
            Up to 4 participants · E2E encrypted via WebRTC
          </p>
          <div className="flex items-center justify-center gap-4 text-[11px] text-text-secondary/30 font-mono">
            <span>WebRTC</span>
            <span>·</span>
            <span>Socket.IO</span>
            <span>·</span>
            <span>Next.js</span>
          </div>
        </div>
      </div>
    </main>
  );
}
