import { Router, Request, Response, NextFunction } from 'express';
import ActivityHistory from '../models/ActivityHistory.js';

const router = Router();

// GET all activity history
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as any).user;
    const filter: any = { userId };
    if (req.query.loanId) filter.loanId = req.query.loanId;
    if (req.query.month) filter.month = req.query.month;
    const records = await ActivityHistory.find(filter).sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    next(err);
  }
});

export default router;
