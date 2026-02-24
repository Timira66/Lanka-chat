import express from 'express';
import jwt from 'jsonwebtoken';
import db from '../db.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'lankachat-super-secret-key';

// Middleware to authenticate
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

router.post('/add', (req: any, res: any) => {
  const { email } = req.body;
  const userId = req.userId;

  if (!email) return res.status(400).json({ error: 'Email is required' });

  const contactUser = db.prepare('SELECT id, email, username, profileImage, status, isOnline, lastSeen FROM users WHERE email = ?').get(email) as any;
  
  if (!contactUser) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (contactUser.id === userId) {
    return res.status(400).json({ error: 'Cannot add yourself' });
  }

  try {
    db.prepare('INSERT INTO contacts (userId, contactId) VALUES (?, ?)').run(userId, contactUser.id);
    res.json({ message: 'Contact added successfully', contact: contactUser });
  } catch (err: any) {
    if (err.code === 'SQLITE_CONSTRAINT_PRIMARYKEY') {
      return res.status(400).json({ error: 'Contact already exists' });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/', (req: any, res: any) => {
  const userId = req.userId;
  const contacts = db.prepare(`
    SELECT u.id, u.email, u.username, u.profileImage, u.status, u.isOnline, u.lastSeen
    FROM contacts c
    JOIN users u ON c.contactId = u.id
    WHERE c.userId = ?
  `).all(userId);
  
  res.json({ contacts });
});

export default router;
