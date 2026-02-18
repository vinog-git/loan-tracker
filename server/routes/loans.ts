import { Router, Request, Response, NextFunction } from 'express';
import LoanSubmission from '../models/LoanSubmission.js';
import FormTemplate from '../models/FormTemplate.js';

const router = Router();

async function validateSubmission(body: any) {
  if (!body.templateId) return 'templateId is required';
  if (!body.name || typeof body.name !== 'string' || !body.name.trim()) {
    return 'Submission name is required';
  }
  const template = await FormTemplate.findById(body.templateId);
  if (!template) return 'Template not found';
  const validKeys = new Set(template.fields.map((f) => f.fieldKey));
  const valueKeys = Object.keys(body.values || {});
  for (const key of valueKeys) {
    if (key.startsWith('_')) continue;
    if (!validKeys.has(key)) {
      return `Unknown field key: ${key}`;
    }
  }
  return null;
}

// GET all submissions
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as any).user;
    const filter: any = { userId };
    if (req.query.templateId) filter.templateId = req.query.templateId;
    const submissions = await LoanSubmission.find(filter).sort({ createdAt: -1 });
    res.json(submissions);
  } catch (err) {
    next(err);
  }
});

// GET single submission
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as any).user;
    const submission = await LoanSubmission.findOne({ _id: req.params.id, userId });
    if (!submission) return res.status(404).json({ error: 'Submission not found' });
    res.json(submission);
  } catch (err) {
    next(err);
  }
});

// POST create submission
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const error = await validateSubmission(req.body);
    if (error) return res.status(400).json({ error });
    const { userId } = (req as any).user;
    const submission = await LoanSubmission.create({ ...req.body, userId });
    res.status(201).json(submission);
  } catch (err) {
    next(err);
  }
});

// PUT update submission
router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const error = await validateSubmission(req.body);
    if (error) return res.status(400).json({ error });
    const { userId } = (req as any).user;
    const submission = await LoanSubmission.findOneAndUpdate(
      { _id: req.params.id, userId },
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );
    if (!submission) return res.status(404).json({ error: 'Submission not found' });
    res.json(submission);
  } catch (err) {
    next(err);
  }
});

// DELETE submission
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as any).user;
    const submission = await LoanSubmission.findOneAndDelete({ _id: req.params.id, userId });
    if (!submission) return res.status(404).json({ error: 'Submission not found' });
    res.json({ message: 'Submission deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
