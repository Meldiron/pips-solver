import { Header } from './Header';
import { Panel } from './Panel';
import { PuzzleGrid } from './PuzzleGrid';

interface AdvancedEditorProps {
  onBack: () => void;
}

export function AdvancedEditor({ onBack }: AdvancedEditorProps) {
  return (
    <div className="dark flex h-screen flex-col overflow-hidden bg-background text-foreground">
      <Header onBack={onBack} />
      <div className="flex flex-1 overflow-hidden">
        <Panel />
        <PuzzleGrid />
      </div>
    </div>
  );
}
