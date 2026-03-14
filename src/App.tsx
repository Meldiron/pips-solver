import { useReducer, useState } from 'react';
import { reducer, initialState, StoreContext } from './store';
import { Landing } from './components/Landing';
import { AdvancedEditor } from './components/AdvancedEditor';
import { SimpleWizard } from './components/SimpleWizard';

type View = 'landing' | 'simple' | 'advanced';

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [view, setView] = useState<View>('landing');

  const handleStart = (mode: 'simple' | 'advanced') => {
    dispatch({ type: 'RESET' });
    setView(mode);
  };

  const handleBack = () => {
    setView('landing');
  };

  if (view === 'landing') {
    return <Landing onStart={handleStart} />;
  }

  return (
    <StoreContext.Provider value={{ state, dispatch }}>
      {view === 'advanced' ? (
        <AdvancedEditor onBack={handleBack} />
      ) : (
        <SimpleWizard onBack={handleBack} />
      )}
    </StoreContext.Provider>
  );
}
