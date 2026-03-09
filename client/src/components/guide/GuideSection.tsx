interface GuideSectionProps {
  title: string;
  description: string;
  screenshots: { src: string; alt: string }[];
  step?: number;
}

export function GuideSection({ title, description, screenshots, step }: GuideSectionProps) {
  return (
    <section className="space-y-4">
      <div>
        {step != null && (
          <span className="text-xs font-medium text-primary uppercase tracking-wider">Step {step}</span>
        )}
        <h2 className="text-lg font-semibold mt-1">{title}</h2>
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      </div>
      <div className={screenshots.length > 1 ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : ''}>
        {screenshots.map((s) => (
          <img
            key={s.src}
            src={s.src}
            alt={s.alt}
            className="rounded-lg border border-border w-full"
            loading="lazy"
          />
        ))}
      </div>
    </section>
  );
}
