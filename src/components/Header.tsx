import { useStore } from '../store';
import { Button } from '@/components/ui/button';
import { Grid3X3, Paintbrush, Play } from 'lucide-react';
import type { Mode } from '../types';

const MODES: { mode: Mode; label: string; icon: React.ReactNode }[] = [
  { mode: 'grid', label: 'Edit Grid', icon: <Grid3X3 className="size-3.5" /> },
  { mode: 'paint', label: 'Paint Regions', icon: <Paintbrush className="size-3.5" /> },
  { mode: 'solve', label: 'Solve', icon: <Play className="size-3.5" /> },
];

interface HeaderProps {
  onBack?: () => void;
}

export function Header({ onBack }: HeaderProps) {
  const { state, dispatch } = useStore();

  return (
    <header className="flex h-12 shrink-0 items-center gap-4 border-b border-border bg-background px-5">
      {onBack && (
        <>
          <button
            onClick={onBack}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            &larr; Home
          </button>
          <div className="h-4 w-px bg-border" />
        </>
      )}
      <h1 className="text-sm font-semibold tracking-tight">Pips Solver</h1>
      <div className="h-4 w-px bg-border" />
      <div className="flex items-center gap-1">
        {MODES.map(({ mode, label, icon }) => (
          <Button
            key={mode}
            variant={state.mode === mode ? 'secondary' : 'ghost'}
            size="sm"
            className={
              state.mode === mode
                ? 'bg-secondary text-foreground'
                : 'text-muted-foreground'
            }
            onClick={() => dispatch({ type: 'SET_MODE', mode })}
          >
            {icon}
            {label}
          </Button>
        ))}
      </div>
    </header>
  );
}
