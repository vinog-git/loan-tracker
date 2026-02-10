import { Spinner } from '@/components/Spinner';
import { LoanPanel } from './LoanPanel';
import { useTemplates } from '@/hooks/useTemplates';
import { useAllLoans } from '@/hooks/useLoanData';

export function ComparisonPage() {
  const { templates, loading: loadingTemplates } = useTemplates();
  const { loans, loading: loadingLoans } = useAllLoans();

  if (loadingTemplates || loadingLoans) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <Spinner />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">Compare Loans</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <LoanPanel templates={templates} loans={loans} label="Loan A" />
        <LoanPanel templates={templates} loans={loans} label="Loan B" />
      </div>
    </div>
  );
}
