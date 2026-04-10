import { Router, Request, Response, NextFunction } from 'express';
import ActivityHistory from '../models/ActivityHistory.js';
import LoanSubmission from '../models/LoanSubmission.js';
import FormTemplate from '../models/FormTemplate.js';

const router = Router();

// Current billing month: premium due on the 10th covers that calendar month
function getCurrentBillingMonth(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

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

// GET loan IDs that have NOT had a premium paid for the current billing month
router.get('/unpaid-premiums', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as any).user;
    const month = getCurrentBillingMonth();

    // All loans for this user
    const loans = await LoanSubmission.find({ userId });

    // Loan IDs that have a premium record (and no subsequent revert) for this month
    const paidLoanIds = new Set<string>();
    for (const loan of loans) {
      const template = await FormTemplate.findById(loan.templateId);
      if (!template || !template.emiMappings) continue;

      const emi = template.emiMappings;
      if (!emi.principalOutstanding || !emi.interestRate || !emi.unpaidInstallments || !emi.emi) continue;

      const principalOS = Number(loan.values.get(emi.principalOutstanding)) || 0;
      const unpaid = Number(loan.values.get(emi.unpaidInstallments)) || 0;
      if (principalOS <= 0 || unpaid <= 0) {
        // Loan is fully paid, skip
        paidLoanIds.add(loan._id.toString());
        continue;
      }

      // If this loan has zero lifetime records, the feature is new for it.
      // Seed a premium record for the current month so it's not flagged as unpaid.
      const totalRecords = await ActivityHistory.countDocuments({ userId, loanId: loan._id });
      if (totalRecords === 0) {
        const emiKey = emi.emi;
        const emiAmount = emiKey ? Number(loan.values.get(emiKey)) || 0 : 0;
        await ActivityHistory.create({
          userId,
          loanId: loan._id,
          type: 'premium',
          actor: 'system-migration',
          amount: emiAmount,
          month,
        });
        paidLoanIds.add(loan._id.toString());
        continue;
      }

      // Check if there's a net premium payment for this month
      const premiumCount = await ActivityHistory.countDocuments({
        userId,
        loanId: loan._id,
        type: 'premium',
        month,
      });
      const revertCount = await ActivityHistory.countDocuments({
        userId,
        loanId: loan._id,
        type: 'revert',
        month,
      });

      if (premiumCount > revertCount) {
        paidLoanIds.add(loan._id.toString());
      }
    }

    const unpaidLoanIds = loans
      .map((l) => l._id.toString())
      .filter((id) => !paidLoanIds.has(id));

    res.json({ month, unpaidLoanIds });
  } catch (err) {
    next(err);
  }
});

export default router;
