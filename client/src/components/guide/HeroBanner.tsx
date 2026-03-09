import { Button } from '@/components/ui/button';

interface HeroBannerProps {
  onLogin: () => void;
}

export function HeroBanner({ onLogin }: HeroBannerProps) {
  return (
    <section className="py-16 text-center space-y-6">
      <div className="space-y-3">
        <h1 className="text-4xl font-semibold tracking-tight">
          Take control of your <span className="text-primary">loans</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto">
          Track EMIs, run part-payment projections, and see exactly when you'll be debt-free — all in one place.
        </p>
      </div>
      <div className="flex items-center justify-center gap-3">
        <Button size="lg" onClick={onLogin}>Get Started</Button>
        <Button size="lg" variant="outline" asChild>
          <a href="#guide">See How It Works</a>
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto pt-4">
        <div>
          <p className="text-2xl font-semibold text-primary">EMI</p>
          <p className="text-xs text-muted-foreground">Track every payment</p>
        </div>
        <div>
          <p className="text-2xl font-semibold text-primary">Projections</p>
          <p className="text-xs text-muted-foreground">See savings instantly</p>
        </div>
        <div>
          <p className="text-2xl font-semibold text-primary">Dashboard</p>
          <p className="text-xs text-muted-foreground">Your loans at a glance</p>
        </div>
      </div>
    </section>
  );
}
