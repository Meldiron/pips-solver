import { Sparkles, Layers, Zap } from 'lucide-react';

interface LandingProps {
  onStart: (mode: 'simple' | 'advanced') => void;
}

export function Landing({ onStart }: LandingProps) {
  return (
    <div className="dark flex min-h-screen flex-col items-center justify-center bg-background px-6 text-foreground">
      <div className="flex max-w-2xl flex-col items-center text-center">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs text-muted-foreground">
          <Sparkles className="size-3" />
          NYT Pips Puzzle Solver
        </div>

        {/* Hero */}
        <h1 className="mb-3 text-4xl font-bold tracking-tight sm:text-5xl">
          Solve any Pips puzzle
          <br />
          <span className="text-muted-foreground">in seconds.</span>
        </h1>
        <p className="mb-10 max-w-md text-sm leading-relaxed text-muted-foreground">
          Define your board, set the constraints, and let the solver find the
          exact domino placement. Works for every difficulty level.
        </p>

        {/* Mode cards */}
        <div className="grid w-full max-w-lg grid-cols-2 gap-3">
          <button
            className="group flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-5 text-left transition-all hover:border-foreground/20 hover:bg-muted/50"
            onClick={() => onStart('simple')}
          >
            <div className="flex size-9 items-center justify-center rounded-lg bg-foreground text-background">
              <Zap className="size-4" />
            </div>
            <div>
              <p className="mb-1 text-sm font-semibold text-foreground">
                Guided
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Step-by-step wizard. Set up your board one screen at a time.
                Best for first-timers.
              </p>
            </div>
            <span className="mt-auto text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
              Start guided &rarr;
            </span>
          </button>

          <button
            className="group flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-5 text-left transition-all hover:border-foreground/20 hover:bg-muted/50"
            onClick={() => onStart('advanced')}
          >
            <div className="flex size-9 items-center justify-center rounded-lg border border-border bg-muted">
              <Layers className="size-4 text-muted-foreground" />
            </div>
            <div>
              <p className="mb-1 text-sm font-semibold text-foreground">
                Advanced
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                All controls visible at once. Full power, no hand-holding.
                For experienced users.
              </p>
            </div>
            <span className="mt-auto text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
              Open editor &rarr;
            </span>
          </button>
        </div>
      </div>

      {/* Footer */}
      <p className="mt-16 text-[11px] text-muted-foreground/60">
        Not affiliated with The New York Times.
      </p>
    </div>
  );
}
