import type { ReactNode } from "react";

interface Props {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
  children: ReactNode;
}

export function PageShell({ title, eyebrow, action, children }: Props) {
  return (
    <div className="max-w-6xl mx-auto px-5 md:px-10 py-8 md:py-12">
      <header className="flex items-end justify-between gap-4 mb-8 md:mb-10">
        <div>
          {eyebrow && (
            <div className="text-[11px] uppercase tracking-[0.22em] text-foreground/40 mb-2">
              {eyebrow}
            </div>
          )}
          <h1 className="font-serif text-4xl md:text-5xl text-cream leading-none">
            {title}
          </h1>
        </div>
        {action}
      </header>
      {children}
    </div>
  );
}