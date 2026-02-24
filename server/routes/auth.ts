import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import FormTemplate from '../models/FormTemplate.js';
import { DEFAULT_TEMPLATES } from '../data/defaultTemplates.js';

const router = Router();

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      res.status(400).json({ error: 'Username and password are required' });
      return;
    }

    const user = await User.findOne({ username });
    if (!user) {
      res.status(401).json({ error: 'Invalid username or password' });
      return;
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      res.status(401).json({ error: 'Invalid username or password' });
      return;
    }

    // Seed default system templates on first login
    const hasSystemTemplates = await FormTemplate.exists({ userId: user._id, isSystem: true });
    if (!hasSystemTemplates) {
      await FormTemplate.insertMany(
        DEFAULT_TEMPLATES.map((t) => ({ ...t, userId: user._id }))
      );
    }

    const jwtPayload = { userId: user._id, username: user.username };
    const accessToken = jwt.sign(jwtPayload, process.env.JWT_SECRET!, { expiresIn: '1h' });
    const refreshToken = jwt.sign(jwtPayload, process.env.JWT_REFRESH_SECRET!, { expiresIn: '7d' });

    res.json({ accessToken, refreshToken });
  } catch (err) {
    next(err);
  }
});

router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    res.status(400).json({ error: 'Refresh token is required' });
    return;
  }

  try {
    const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as { userId: string; username: string };

    // Re-fetch user to ensure they still exist and get current _id
    const user = await User.findOne({ username: payload.username });
    if (!user) {
      res.status(401).json({ error: 'User no longer exists' });
      return;
    }

    const jwtPayload = { userId: user._id, username: user.username };
    const accessToken = jwt.sign(jwtPayload, process.env.JWT_SECRET!, { expiresIn: '1h' });
    const newRefreshToken = jwt.sign(jwtPayload, process.env.JWT_REFRESH_SECRET!, { expiresIn: '7d' });

    res.json({ accessToken, refreshToken: newRefreshToken });
  } catch {
    res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
});

export default router;
