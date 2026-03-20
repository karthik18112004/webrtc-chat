import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server, Socket } from 'socket.io';

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();
const port = process.env.PORT || 3000;

interface RoomMap {
  [roomId: string]: Set<string>;
}

const rooms: RoomMap = {};

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket: Socket) => {
    console.log(`[+] User connected: ${socket.id}`);

    // Handle user joining a room
    socket.on('join-room', (roomId: string) => {
      console.log(`[>] ${socket.id} joining room: ${roomId}`);
      
      // Initialize room if it doesn't exist
      if (!rooms[roomId]) {
        rooms[roomId] = new Set();
      }

      // Get existing participants before adding new one
      const existingPeers = Array.from(rooms[roomId]);

      // Add this socket to the room
      rooms[roomId].add(socket.id);
      socket.join(roomId);

      // Send new user the list of existing peers
      socket.emit('existing-peers', existingPeers);

      // Notify existing peers about the new user
      existingPeers.forEach((peerId) => {
        io.to(peerId).emit('peer-joined', socket.id);
      });

      console.log(`[=] Room ${roomId} now has ${rooms[roomId].size} participants`);
    });

    // Handle WebRTC offer
    socket.on('offer', (data: { to: string; offer: any }) => {
      console.log(`[>] Offer from ${socket.id} to ${data.to}`);
      io.to(data.to).emit('offer', {
        from: socket.id,
        offer: data.offer,
      });
    });

    // Handle WebRTC answer
    socket.on('answer', (data: { to: string; answer: any }) => {
      console.log(`[>] Answer from ${socket.id} to ${data.to}`);
      io.to(data.to).emit('answer', {
        from: socket.id,
        answer: data.answer,
      });
    });

    // Handle ICE candidates
    socket.on('ice-candidate', (data: { to: string; candidate: any }) => {
      io.to(data.to).emit('ice-candidate', {
        from: socket.id,
        candidate: data.candidate,
      });
    });

    // Handle chat messages
    socket.on('chat-message', (data: { roomId: string; message: string; senderName: string }) => {
      console.log(`[chat] ${socket.id}: ${data.message}`);
      // Broadcast to all others in the room
      socket.to(data.roomId).emit('chat-message', {
        from: socket.id,
        message: data.message,
        senderName: data.senderName,
        timestamp: Date.now(),
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`[-] User disconnected: ${socket.id}`);

      // Find and remove from all rooms
      for (const roomId in rooms) {
        if (rooms[roomId].has(socket.id)) {
          rooms[roomId].delete(socket.id);
          
          // Notify remaining peers
          socket.to(roomId).emit('peer-disconnected', socket.id);

          // Clean up empty rooms
          if (rooms[roomId].size === 0) {
            delete rooms[roomId];
            console.log(`[x] Room ${roomId} removed (empty)`);
          }
        }
      }
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://localhost:${port}`);
    console.log(`> WebSocket signaling server running`);
  });
});
