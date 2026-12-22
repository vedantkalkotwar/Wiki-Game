import { ArrowLeft, RotateCcw, ArrowRight } from 'lucide-react';

export function GameBar({ start, target, steps, path, loading, onBack, onReset, onNewGame }) {
  return (
    <div className="gamebar">
      <div className="game-route">
        <div className="route-cell"><span>START</span><b>{start}</b></div>
        <ArrowRight className="game-arrow" size={16}/>
        <div className="route-cell target-cell"><span>DESTINATION</span><b>{target}</b></div>
      </div>
      <div className="game-controls">
        <div className="step-pill"><span>STEPS</span><strong>{steps}</strong></div>
        <button className="quiet-button control" onClick={onBack} disabled={path.length < 2 || loading} title="Go back">
          <ArrowLeft size={16}/> Back
        </button>
        <button className="quiet-button control" onClick={onReset} disabled={loading}>
          <RotateCcw size={15}/> Reset
        </button>
        <button className="quiet-button control new-button" onClick={onNewGame}>New game</button>
      </div>
    </div>
  );
}
