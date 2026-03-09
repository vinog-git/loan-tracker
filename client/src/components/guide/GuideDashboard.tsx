import { GuideSection } from './GuideSection';

export function GuideDashboard() {
  return (
    <GuideSection
      step={5}
      title="Customize Your Dashboard"
      description="Add widgets to track your loans at a glance. Click 'Add Widget' to create bar or line charts that compare principal, EMI, or other fields across your loans. Each widget can be edited or removed."
      screenshots={[
        { src: '/assets/guide/dashboard.png', alt: 'Dashboard page' },
      ]}
    />
  );
}
