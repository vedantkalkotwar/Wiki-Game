import { X, Trophy, ArrowRight, Check, RotateCcw, Sparkles, Star } from 'lucide-react';
import { Confetti } from './Confetti';

function celebrationMessage(steps) {
  if (steps <= 1) return 'Incredible — you got there in just one step!';
  if (steps <= 3) return 'Nicely done! A short and sweet journey.';
  if (steps <= 6) return 'Great wandering! You followed your curiosity well.';
  if (steps <= 10) return 'What an adventure! A scenic route to the destination.';
  return 'An epic quest! That took patience and a good nose for links.';
}

export function VictoryModal({
  isVictory, start, target, steps, path, onClose, onPlayAgain, onNewChallenge, onCopyResult,
}) {
  if (!isVictory) return null;

  const msg = celebrationMessage(steps);

  return (
    <div className="modal-backdrop" role="presentation">
      <Confetti particleCount={140} duration={5000} />
      <section className="victory-modal" role="dialog" aria-modal="true" aria-labelledby="victory-title">
        <button className="modal-close" aria-label="Close" onClick={onClose}>
          <X size={18}/>
        </button>
        <div className="trophy-mark">
          <Trophy size={34}/>
          <div className="sparkles"><Star size={14}/><Star size={10}/><Star size={12}/></div>
        </div>
        <div className="eyebrow victory-eyebrow">CONGRATULATIONS!</div>
        <h2 id="victory-title">You made it!</h2>
        <p className="victory-sub">{msg}</p>
        <div className="victory-route">
          <span>{start}</span><ArrowRight size={17}/><b>{target}</b>
        </div>
        <div className="victory-steps">
          <strong>{steps}</strong><span>{steps === 1 ? 'step' : 'steps'} of curiosity</span>
        </div>
        <div className="victory-path">
          <span className="eyebrow">YOUR PATH</span>
          <div>
            {path.map((p, i) => (
              <React.Fragment key={`${i}-${p}`}>
                <span className={i === path.length - 1 ? 'final' : ''}>{p}</span>
                {i < path.length - 1 && <i>→</i>}
              </React.Fragment>
            ))}
          </div>
        </div>
        <div className="modal-actions">
          <button className="primary-button" onClick={onPlayAgain}>
            <RotateCcw size={15}/> Play again
          </button>
          <button className="quiet-button" onClick={onNewChallenge}>
            New challenge <ArrowRight size={15}/>
          </button>
          <button className="share-button" onClick={onCopyResult}>
            <Check size={15}/> Copy result
          </button>
        </div>
      </section>
    </div>
  );
}
