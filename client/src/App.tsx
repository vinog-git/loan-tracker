import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { TemplatesPage } from '@/pages/TemplatesPage';
import { FormPage } from '@/pages/FormPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { SubmissionsPage } from '@/pages/SubmissionsPage';
import { LoanPage } from '@/pages/LoanPage';
import { ProjectionsPage } from '@/pages/ProjectionsPage';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/templates/:id" element={<FormPage />} />
          <Route path="/loans/:id" element={<LoanPage />} />
          <Route path="/submissions" element={<SubmissionsPage />} />
          <Route path="/projections" element={<ProjectionsPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
