import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { TemplatesPage } from '@/pages/TemplatesPage';
import { FormPage } from '@/pages/FormPage';
import { ComparePage } from '@/pages/ComparePage';
import { DashboardPage } from '@/pages/DashboardPage';
import { SubmissionsPage } from '@/pages/SubmissionsPage';
import { LoanPage } from '@/pages/LoanPage';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/templates/:id" element={<FormPage />} />
          <Route path="/templates/:templateId/loans/:loanId" element={<LoanPage />} />
          <Route path="/submissions" element={<SubmissionsPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
