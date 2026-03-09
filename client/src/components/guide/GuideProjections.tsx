import { GuideSection } from './GuideSection';

export function GuideProjections() {
  return (
    <GuideSection
      step={6}
      title="Run Projections"
      description="Select one or more loans, enter a part-payment amount, and instantly see how many EMIs you save, the interest saved, and the new end date. The debt reduction curve shows the impact visually over time."
      screenshots={[
        { src: '/assets/guide/projections-page.png', alt: 'Projections page with chart' },
      ]}
    />
  );
}
