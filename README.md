# SIGNAL — WebRTC Video Chat

A production-ready, multi-peer video chat application built with Next.js 14, TypeScript, WebRTC, and Socket.IO. Supports up to 4 participants in a mesh topology with real-time text chat.

## Features

- **Peer-to-peer video/audio** via WebRTC (no media passes through the server)
- **Mesh topology** — each peer connects directly to every other peer (up to 4 participants)
- **Real-time text chat** via Socket.IO
- **In-call controls**: mute mic, toggle camera, hang up
- **Connection status indicators**: waiting / connecting / connected
- **Graceful peer disconnect** — remote video removed automatically
- **Trickle ICE** for fast connection establishment
- **Fully containerized** with Docker & Docker Compose

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                    Custom Next.js Server                 │
│  ┌─────────────────────┐  ┌────────────────────────────┐ │
│  │  Next.js App Router │  │   Socket.IO Signaling      │ │
│  │  (Pages & API)      │  │   - join-room              │ │
│  │                     │  │   - offer / answer         │ │
│  │  /                  │  │   - ice-candidate          │ │
│  │  /room/[roomId]     │  │   - chat-message           │ │
│  │  /api/health        │  │   - peer-disconnected      │ │
│  └─────────────────────┘  └────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘

WebRTC Mesh (4 peers = 6 direct P2P connections):

  Peer A ──────── Peer B
    │  ╲          │  ╲
    │    ╲        │    ╲
    │      ╲      │      ╲
  Peer C ──────── Peer D
```

### Signaling Flow

1. Peer A joins room → server sends list of existing peers
2. Peer A creates `RTCPeerConnection` for each existing peer, sends `offer`
3. Existing peer receives `offer`, creates `RTCPeerConnection`, sends `answer`
4. Both sides exchange `ice-candidate` messages (trickle ICE)
5. Direct P2P connection established — media flows directly between browsers

### Key Modules

| File | Purpose |
|------|---------|
| `server.ts` | Custom HTTP + Socket.IO signaling server |
| `hooks/usePeerConnections.ts` | WebRTC lifecycle: offer/answer/ICE, state tracking |
| `hooks/useUserMedia.ts` | Camera/mic access, track enable/disable |
| `components/VideoRoom.tsx` | Main orchestrator: socket events → WebRTC actions |
| `components/ChatPanel.tsx` | Real-time text chat UI |
| `components/StatusIndicator.tsx` | Connection state display |

## Quick Start

### With Docker (Recommended)

```bash
# Clone and enter project
git clone <repo-url>
cd webrtc-video-chat

# Copy environment file
cp .env.example .env.local

# Build and run
docker-compose up --build

# Visit
open http://localhost:3000
```

### Without Docker

```bash
# Install dependencies
npm install

# Copy environment
cp .env.example .env.local

# Run development server
npm run dev

# Visit
open http://localhost:3000
```

## Environment Variables

See `.env.example` for all variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `NEXT_PUBLIC_STUN_SERVER` | `stun:stun.l.google.com:19302` | STUN server for NAT traversal |
| `NODE_ENV` | `development` | Node environment |

## Testing Multi-Peer Calls

1. Open `http://localhost:3000` and create a room
2. Copy the room URL
3. Open the URL in 2–4 browser tabs or different browsers
4. Each tab acts as a separate peer
5. Grant camera/mic permissions in each tab

> **Note**: Browsers may restrict camera access to one tab. Use different browser windows or profiles to test video fully.

## UI Test IDs

All interactive elements have `data-test-id` attributes for automated testing:

| Element | `data-test-id` |
|---------|---------------|
| Local video element | `local-video` |
| Remote video container | `remote-video-container` |
| Mute microphone button | `mute-mic-button` |
| Toggle camera button | `toggle-camera-button` |
| Hang up button | `hangup-button` |
| Waiting status indicator | `status-waiting` |
| Connecting status indicator | `status-connecting` |
| Connected status indicator | `status-connected` |
| Chat message input | `chat-input` |
| Chat submit button | `chat-submit` |
| Chat message log | `chat-log` |
| Individual chat message | `chat-message` |

## Health Check

```bash
curl http://localhost:3000/api/health
# {"status":"ok","timestamp":"...","service":"webrtc-video-chat"}
```

## Scalability Considerations

This implementation uses a **mesh topology**:

- ✅ Simple to implement, no central media server needed
- ✅ True P2P — lowest possible latency
- ⚠️ Connections grow quadratically: N peers = N(N-1)/2 connections
- ⚠️ Each peer uploads N-1 streams — bandwidth doubles per added peer

For production at scale, consider a **Selective Forwarding Unit (SFU)** like:
- [mediasoup](https://mediasoup.org/) — self-hosted Node.js SFU
- [LiveKit](https://livekit.io/) — managed SFU
- [Janus](https://janus.conf.meetecho.com/) — open source media server

An SFU receives each participant's media once and forwards selectively, drastically reducing per-client bandwidth.

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript** — full type safety
- **Socket.IO** — WebSocket signaling
- **WebRTC** (native browser APIs) — P2P media
- **Tailwind CSS** — styling
- **Docker** — containerization
