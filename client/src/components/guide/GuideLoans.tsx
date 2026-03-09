import { GuideSection } from './GuideSection';

export function GuideLoans() {
  return (
    <GuideSection
      step={4}
      title="View Your Loans"
      description="The Loans page lists all your saved loans in a table with key details — principal, ROI, EMI, and remaining installments. Switch between list and card views. Click the eye icon to view full loan details including the EMI amortization schedule."
      screenshots={[
        { src: '/assets/guide/loans-list.png', alt: 'Loans list' },
        { src: '/assets/guide/loan-detail.png', alt: 'Loan detail with EMI schedule' },
      ]}
    />
  );
}
