import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { LoginPage } from '@/pages/LoginPage';
import { TemplatesPage } from '@/pages/TemplatesPage';
import { FormPage } from '@/pages/FormPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { SubmissionsPage } from '@/pages/SubmissionsPage';
import { LoanPage } from '@/pages/LoanPage';
import { ProjectionsPage } from '@/pages/ProjectionsPage';
import { GuidePage } from '@/pages/GuidePage';
import { PayPremiumFab } from '@/components/PayPremiumFab';
import { AutoPayDialog } from '@/components/AutoPayDialog';

function AppLayout() {
  const location = useLocation();
  const isLogin = location.pathname === '/';

  return (
    <div className="min-h-screen bg-background text-foreground">
      {!isLogin && <Navbar />}
      {!isLogin && <PayPremiumFab />}
      {!isLogin && <AutoPayDialog />}
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/templates" element={<ProtectedRoute><TemplatesPage /></ProtectedRoute>} />
        <Route path="/templates/:id" element={<ProtectedRoute><FormPage /></ProtectedRoute>} />
        <Route path="/templates/:templateId/loans/:loanId" element={<ProtectedRoute><LoanPage /></ProtectedRoute>} />
        <Route path="/submissions" element={<ProtectedRoute><SubmissionsPage /></ProtectedRoute>} />
        <Route path="/projections" element={<ProtectedRoute><ProjectionsPage /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/guide" element={<ProtectedRoute><GuidePage /></ProtectedRoute>} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppLayout />
        <Toaster position="bottom-right" theme="dark" richColors />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
