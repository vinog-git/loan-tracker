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
    const templates = await FormTemplate.find().sort({ createdAt: -1 });
    res.json(templates);
  } catch (err) {
    next(err);
  }
});

// GET single template
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const template = await FormTemplate.findById(req.params.id);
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
    const template = await FormTemplate.create(req.body);
    res.status(201).json(template);
  } catch (err) {
    next(err);
  }
});

// PUT update template
router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const error = validateTemplate(req.body);
    if (error) return res.status(400).json({ error });
    const template = await FormTemplate.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );
    if (!template) return res.status(404).json({ error: 'Template not found' });
    res.json(template);
  } catch (err) {
    next(err);
  }
});

// DELETE template
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const template = await FormTemplate.findByIdAndDelete(req.params.id);
    if (!template) return res.status(404).json({ error: 'Template not found' });
    res.json({ message: 'Template deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
