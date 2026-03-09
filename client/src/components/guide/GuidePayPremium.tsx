import { GuideSection } from './GuideSection';

export function GuidePayPremium() {
  return (
    <GuideSection
      step={7}
      title="Pay EMI Premium"
      description="The PAY button in the bottom-right corner lets you quickly pay the monthly EMI for one or more loans. Select the loans, confirm, and the outstanding principal and installment count update automatically."
      screenshots={[
        { src: '/assets/guide/pay-premium.png', alt: 'Pay Premium dialog' },
      ]}
    />
  );
}
