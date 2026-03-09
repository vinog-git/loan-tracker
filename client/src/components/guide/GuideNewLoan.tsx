import { GuideSection } from './GuideSection';

export function GuideNewLoan() {
  return (
    <GuideSection
      step={3}
      title="Submit a New Loan"
      description="Fill in the loan details — principal, interest rate, EMI, and installment count. Give it a name and click Save. Your new loan will appear on the Loans page."
      screenshots={[
        { src: '/assets/guide/template-form.png', alt: 'Template form' },
      ]}
    />
  );
}
