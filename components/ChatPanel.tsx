'use client';

import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { ChatMessage } from '@/types';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
}

export function ChatPanel({ messages, onSendMessage }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const logRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setInput('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="w-72 flex flex-col bg-muted border-l border-border">
      {/* Chat header */}
      <div className="px-4 py-3 border-b border-border">
        <h2 className="text-text-primary text-sm font-semibold tracking-wide">Chat</h2>
        <p className="text-text-secondary text-xs mt-0.5">{messages.length} messages</p>
      </div>

      {/* Message log */}
      <div
        data-test-id="chat-log"
        ref={logRef}
        className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#252b3b transparent',
        }}
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <svg className="w-8 h-8 text-border mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-text-secondary text-xs">No messages yet</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              data-test-id="chat-message"
              className={`flex flex-col animate-slide-up ${msg.isLocal ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span className={`text-[10px] font-mono ${msg.isLocal ? 'text-signal' : 'text-pulse'}`}>
                  {msg.isLocal ? 'You' : msg.senderName || msg.from.slice(0, 8)}
                </span>
                <span className="text-[10px] text-text-secondary">
                  {formatTime(msg.timestamp)}
                </span>
              </div>
              <div
                className={`max-w-[200px] px-3 py-2 rounded-2xl text-sm leading-relaxed break-words ${
                  msg.isLocal
                    ? 'bg-signal/20 text-signal border border-signal/30 rounded-tr-sm'
                    : 'bg-border text-text-primary rounded-tl-sm'
                }`}
              >
                {msg.message}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input area */}
      <div className="p-3 border-t border-border">
        <div className="flex gap-2 items-center bg-void rounded-xl border border-border focus-within:border-signal/50 transition-colors">
          <input
            data-test-id="chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message..."
            className="flex-1 bg-transparent text-text-primary text-sm px-3 py-2.5 outline-none placeholder:text-text-secondary/50 min-w-0"
          />
          <button
            data-test-id="chat-submit"
            onClick={handleSubmit}
            disabled={!input.trim()}
            className="mr-2 w-7 h-7 flex items-center justify-center rounded-lg bg-signal/20 text-signal disabled:opacity-30 disabled:cursor-not-allowed hover:bg-signal/30 transition-colors"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
        <p className="text-[10px] text-text-secondary/50 mt-1.5 text-center font-mono">
          Enter to send
        </p>
      </div>
    </div>
  );
}
