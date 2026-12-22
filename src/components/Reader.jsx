import { ExternalLink, RotateCcw } from 'lucide-react';

export function Reader({ current, frame, loading, loadingMessage, error, onRetry, target }) {
  return (
    <section className="reader">
      <div className="reader-topline">
        <span><span className="live-dot"/> WIKIPEDIA ARTICLE</span>
        {current && (
          <a href={`https://en.wikipedia.org/wiki/${encodeURIComponent(current.replaceAll(' ', '_'))}`} target="_blank" rel="noreferrer">
            View source <ExternalLink size={13}/>
          </a>
        )}
      </div>
      {loading && (
        <div className="loading-state">
          <span className="spinner"/><b>{loadingMessage}</b>
          <span>Gathering a little knowledge</span>
          <div className="skeleton wide"/><div className="skeleton"/><div className="skeleton short"/>
        </div>
      )}
      {!loading && error && (
        <div className="error-state">
          <div className="error-icon">!</div>
          <h2>Couldn’t open that page</h2>
          <p>{error}</p>
          <button className="primary-button" onClick={onRetry}>Try again <RotateCcw size={15}/></button>
        </div>
      )}
      {frame.src && <iframe className="wiki-frame" key={frame.key} title="Wikipedia article" src={frame.src} style={{ display: loading || error ? 'none' : undefined }} />}
    </section>
  );
}
