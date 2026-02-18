import { Router, Request, Response, NextFunction } from 'express';
import WidgetConfig from '../models/WidgetConfig.js';
import LoanSubmission from '../models/LoanSubmission.js';

const router = Router();

async function validateWidgets(widgets: any[]) {
  if (!Array.isArray(widgets)) return 'widgets must be an array';
  for (const w of widgets) {
    if (!w.id || !w.type) return 'Each widget must have id and type';
    if (w.loanSubmissionId) {
      const exists = await LoanSubmission.findById(w.loanSubmissionId);
      if (!exists) return `LoanSubmission not found: ${w.loanSubmissionId}`;
    }
  }
  return null;
}

// GET widget config for a dashboard
router.get('/:dashboardId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as any).user;
    let config = await WidgetConfig.findOne({ dashboardId: req.params.dashboardId, userId });
    if (!config) {
      config = await WidgetConfig.create({
        dashboardId: req.params.dashboardId,
        userId,
        widgets: [],
      });
    }
    res.json(config);
  } catch (err) {
    next(err);
  }
});

// PUT save/update widget config
router.put('/:dashboardId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const error = await validateWidgets(req.body.widgets || []);
    if (error) return res.status(400).json({ error });
    const { userId } = (req as any).user;
    const config = await WidgetConfig.findOneAndUpdate(
      { dashboardId: req.params.dashboardId, userId },
      { widgets: req.body.widgets, updatedAt: Date.now() },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(config);
  } catch (err) {
    next(err);
  }
});

export default router;
