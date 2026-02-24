import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import db from './db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'lankachat-super-secret-key';

interface ConnectedUser {
  socketId: string;
  userId: string;
}

const connectedUsers = new Map<string, string>(); // userId -> socketId

export function setupSocket(io: Server) {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
      socket.data.userId = decoded.userId;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const userId = socket.data.userId;
    connectedUsers.set(userId, socket.id);

    // Update user online status
    db.prepare('UPDATE users SET isOnline = 1 WHERE id = ?').run(userId);
    io.emit('user:status', { userId, isOnline: true });

    socket.on('message:send', (data) => {
      const { id, receiverId, content, type } = data;
      
      // Save to DB
      const stmt = db.prepare('INSERT INTO messages (id, senderId, receiverId, content, type, status) VALUES (?, ?, ?, ?, ?, ?)');
      stmt.run(id, userId, receiverId, content, type || 'text', 'sent');

      const message = {
        id,
        senderId: userId,
        receiverId,
        content,
        type: type || 'text',
        status: 'sent',
        createdAt: new Date().toISOString()
      };

      // Send to receiver if online
      const receiverSocketId = connectedUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('message:receive', message);
        
        // Update status to delivered
        db.prepare('UPDATE messages SET status = ? WHERE id = ?').run('delivered', id);
        socket.emit('message:status', { id, status: 'delivered' });
        if (receiverSocketId) {
           io.to(receiverSocketId).emit('message:status', { id, status: 'delivered' });
        }
      }
    });

    socket.on('message:seen', ({ messageId, senderId }) => {
      db.prepare('UPDATE messages SET status = ? WHERE id = ?').run('seen', messageId);
      const senderSocketId = connectedUsers.get(senderId);
      if (senderSocketId) {
        io.to(senderSocketId).emit('message:status', { id: messageId, status: 'seen' });
      }
    });

    socket.on('typing:start', ({ receiverId }) => {
      const receiverSocketId = connectedUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing:start', { userId });
      }
    });

    socket.on('typing:stop', ({ receiverId }) => {
      const receiverSocketId = connectedUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing:stop', { userId });
      }
    });

    socket.on('disconnect', () => {
      connectedUsers.delete(userId);
      db.prepare('UPDATE users SET isOnline = 0, lastSeen = CURRENT_TIMESTAMP WHERE id = ?').run(userId);
      io.emit('user:status', { userId, isOnline: false, lastSeen: new Date().toISOString() });
    });
  });
}
