import express from 'express';
import jwt from 'jsonwebtoken';
import db from '../db.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'lankachat-super-secret-key';

const authenticate = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    req.userId = decoded.userId;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

router.use(authenticate);

router.get('/:contactId', (req: any, res: any) => {
  const userId = req.userId;
  const { contactId } = req.params;

  const messages = db.prepare(`
    SELECT * FROM messages 
    WHERE (senderId = ? AND receiverId = ?) OR (senderId = ? AND receiverId = ?)
    ORDER BY createdAt ASC
  `).all(userId, contactId, contactId, userId);

  res.json({ messages });
});

router.get('/recent/chats', (req: any, res: any) => {
  const userId = req.userId;
  
  // Get latest message for each conversation
  const chats = db.prepare(`
    SELECT 
      u.id as contactId, u.username, u.profileImage, u.isOnline,
      m.content as lastMessage, m.createdAt as lastMessageTime, m.status, m.senderId
    FROM users u
    JOIN (
      SELECT 
        CASE WHEN senderId = ? THEN receiverId ELSE senderId END as otherId,
        MAX(createdAt) as maxCreatedAt
      FROM messages
      WHERE senderId = ? OR receiverId = ?
      GROUP BY otherId
    ) latest ON u.id = latest.otherId
    JOIN messages m ON (
      (m.senderId = ? AND m.receiverId = u.id) OR 
      (m.senderId = u.id AND m.receiverId = ?)
    ) AND m.createdAt = latest.maxCreatedAt
    ORDER BY m.createdAt DESC
  `).all(userId, userId, userId, userId, userId);

  res.json({ chats });
});

export default router;
