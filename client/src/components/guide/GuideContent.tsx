import { GuideLogin } from './GuideLogin';
import { GuideTemplates } from './GuideTemplates';
import { GuideNewLoan } from './GuideNewLoan';
import { GuideLoans } from './GuideLoans';
import { GuideDashboard } from './GuideDashboard';
import { GuideProjections } from './GuideProjections';
import { GuidePayPremium } from './GuidePayPremium';

export function GuideContent() {
  return (
    <div className="space-y-12">
      <GuideLogin />
      <GuideTemplates />
      <GuideNewLoan />
      <GuideLoans />
      <GuideDashboard />
      <GuideProjections />
      <GuidePayPremium />
    </div>
  );
}
