import { Compass } from 'lucide-react';

export function PathPanel({ path, onJumpTo }) {
  return (
    <aside className="path-panel">
      <div className="path-title">
        <span className="eyebrow">YOUR TRAIL</span>
        <span className="path-count">{path.length}</span>
      </div>
      {path.length ? (
        <ol className="path-list">
          {path.map((p, i) => (
            <li key={`${i}-${p}`} className={i === path.length - 1 ? 'current' : ''}>
              <span className="path-node"/>
              {i < path.length - 1 ? <button onClick={() => onJumpTo(i)}>{p}</button> : <span>{p}</span>}
            </li>
          ))}
        </ol>
      ) : (
        <p className="path-empty">Your visited articles will appear here.</p>
      )}
      <div className="trail-note">
        <Compass size={16}/>
        <span>Follow the links that catch your eye. There’s no wrong way through.</span>
      </div>
    </aside>
  );
}
