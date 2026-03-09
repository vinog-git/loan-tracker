import { GuideSection } from './GuideSection';

export function GuideTemplates() {
  return (
    <GuideSection
      step={2}
      title="Browse Templates"
      description="Templates define the fields for different loan types. A system Home Loan template is provided by default. Click 'Add New Loan' to start filling in a loan using that template. You can also preview, clone, or create new templates."
      screenshots={[
        { src: '/assets/guide/templates-list.png', alt: 'Templates page' },
      ]}
    />
  );
}
