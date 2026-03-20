'use client';

interface ControlBarProps {
  isMuted: boolean;
  isCameraOff: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onHangup: () => void;
}

export function ControlBar({
  isMuted,
  isCameraOff,
  onToggleMic,
  onToggleCamera,
  onHangup,
}: ControlBarProps) {
  return (
    <div className="flex items-center justify-center gap-4 py-5 px-6 bg-void/90 backdrop-blur-md border-t border-border">
      {/* Mute button */}
      <button
        data-test-id="mute-mic-button"
        onClick={onToggleMic}
        title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
        className={`
          relative w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-200
          ${isMuted
            ? 'bg-warn/20 border border-warn/50 text-warn hover:bg-warn/30'
            : 'bg-muted border border-border text-text-primary hover:bg-border hover:border-text-secondary'
          }
        `}
      >
        {isMuted ? (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5.98 5.99zM4.27 3L3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z"/>
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>
          </svg>
        )}
      </button>

      {/* Camera toggle */}
      <button
        data-test-id="toggle-camera-button"
        onClick={onToggleCamera}
        title={isCameraOff ? 'Turn camera on' : 'Turn camera off'}
        className={`
          w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-200
          ${isCameraOff
            ? 'bg-warn/20 border border-warn/50 text-warn hover:bg-warn/30'
            : 'bg-muted border border-border text-text-primary hover:bg-border hover:border-text-secondary'
          }
        `}
      >
        {isCameraOff ? (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M21 6.5l-4-4-9.73 9.73L3 8v8h8.27l2.94-2.94L18 17.5l3-3V6.5zm-3 6.48L16.02 11 18 9.02V12.98zM3.41 1.69L2 3.1 5 6.1V16h9.9l2 2H4c-1.1 0-2-.9-2-2V6.17c0-.55.22-1.04.58-1.41L1.69 3.41 3.1 2l19.8 19.8-1.41 1.41L3.41 1.69z"/>
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.362a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
          </svg>
        )}
      </button>

      {/* Hangup */}
      <button
        data-test-id="hangup-button"
        onClick={onHangup}
        title="End call"
        className="w-16 h-14 rounded-2xl flex items-center justify-center bg-warn text-white hover:bg-warn/80 transition-all duration-200 shadow-lg shadow-warn/30"
      >
        <svg className="w-6 h-6 rotate-[135deg]" fill="currentColor" viewBox="0 0 24 24">
          <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
        </svg>
      </button>
    </div>
  );
}
