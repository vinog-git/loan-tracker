import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { HeroBanner } from '@/components/guide/HeroBanner';
import { GuideContent } from '@/components/guide/GuideContent';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(username, password);
      navigate('/submissions', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <header className="border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-14">
          <span className="text-lg font-semibold text-primary">Loan Tracker+</span>
          <Button onClick={() => setOpen(true)}>Login</Button>
        </div>
      </header>

      <main>
        <div className="max-w-5xl mx-auto px-4">
          <HeroBanner onLogin={() => setOpen(true)} />
          <div className="border-t border-border pt-8 pb-16" id="guide">
            <h2 className="text-lg font-semibold mb-6">How It Works</h2>
            <GuideContent />
          </div>
        </div>
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm p-0 gap-0 overflow-hidden">
          <div className="px-6 pt-6 pb-4 text-center">
            <span className="text-lg font-semibold text-primary">Loan Tracker+</span>
            <p className="text-sm text-muted-foreground mt-1">Sign in to your account</p>
          </div>
          <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="username" className="text-xs text-muted-foreground">Username</label>
              <Input
                id="username"
                type="text"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-xs text-muted-foreground">Password</label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-destructive text-center">{error}</p>}
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
          <div className="mx-6 mb-6 rounded-md border border-border px-4 py-3 text-center">
            <p className="text-xs text-muted-foreground">
              Access is by invitation only. Contact the admin to request an account.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
