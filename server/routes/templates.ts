import { Router, Request, Response, NextFunction } from 'express';
import FormTemplate from '../models/FormTemplate.js';

const router = Router();

const VALID_FIELD_TYPES = ['text', 'number', 'boolean', 'date', 'select', 'currency', 'color'];

function validateTemplate(body: any) {
  if (!body.name || typeof body.name !== 'string' || !body.name.trim()) {
    return 'Template name is required';
  }
  if (!Array.isArray(body.fields) || body.fields.length === 0) {
    return 'At least one field is required';
  }
  for (const field of body.fields) {
    if (!field.fieldName || typeof field.fieldName !== 'string') {
      return 'Each field must have a fieldName';
    }
    if (!field.fieldType || !VALID_FIELD_TYPES.includes(field.fieldType)) {
      return `Invalid fieldType: ${field.fieldType}`;
    }
  }
  return null;
}

// GET all templates
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as any).user;
    const templates = await FormTemplate.find({ userId }).sort({ createdAt: -1 });
    res.json(templates);
  } catch (err) {
    next(err);
  }
});

// GET single template
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as any).user;
    const template = await FormTemplate.findOne({ _id: req.params.id, userId });
    if (!template) return res.status(404).json({ error: 'Template not found' });
    res.json(template);
  } catch (err) {
    next(err);
  }
});

// POST create template
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const error = validateTemplate(req.body);
    if (error) return res.status(400).json({ error });
    const { userId } = (req as any).user;
    const template = await FormTemplate.create({ ...req.body, userId });
    res.status(201).json(template);
  } catch (err) {
    next(err);
  }
});

// POST clone template
router.post('/:id/clone', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as any).user;
    const source = await FormTemplate.findOne({ _id: req.params.id, userId });
    if (!source) return res.status(404).json({ error: 'Template not found' });

    const clone = await FormTemplate.create({
      userId,
      name: `${source.name} (Copy)`,
      description: source.description,
      fields: source.fields,
      cardFields: source.cardFields,
      emiMappings: source.emiMappings,
      isSystem: false,
    });
    res.status(201).json(clone);
  } catch (err) {
    next(err);
  }
});

// PUT update template
router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const error = validateTemplate(req.body);
    if (error) return res.status(400).json({ error });
    const { userId } = (req as any).user;
    const existing = await FormTemplate.findOne({ _id: req.params.id, userId });
    if (!existing) return res.status(404).json({ error: 'Template not found' });
    if (existing.isSystem) return res.status(403).json({ error: 'System templates cannot be edited' });

    const template = await FormTemplate.findOneAndUpdate(
      { _id: req.params.id, userId },
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );
    res.json(template);
  } catch (err) {
    next(err);
  }
});

// DELETE template
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as any).user;
    const existing = await FormTemplate.findOne({ _id: req.params.id, userId });
    if (!existing) return res.status(404).json({ error: 'Template not found' });
    if (existing.isSystem) return res.status(403).json({ error: 'System templates cannot be deleted' });

    await existing.deleteOne();
    res.json({ message: 'Template deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
