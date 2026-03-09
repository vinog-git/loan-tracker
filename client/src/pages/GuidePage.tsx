import { GuideContent } from '@/components/guide/GuideContent';

export function GuidePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">User Guide</h1>
      <GuideContent />
    </div>
  );
}
