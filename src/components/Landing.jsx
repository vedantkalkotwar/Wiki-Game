import { Search, Shuffle, ArrowRight, Compass } from 'lucide-react';

export function Landing({
  start, target, setStart, setTarget, startEqualsTarget, randomLoading, randomize, presets, startGame,
  search, setSearch, searching, searchError, searchResults, searchFor, setSearchFor,
  doSearch, choose,
}) {
  return (
    <section className="landing">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-dot"/> NO CLOCK. NO WRONG TURNS.</div>
        <h1>Curiosity is<br/><em>the whole point.</em></h1>
        <p className="hero-lead">A quiet little challenge: wander from one Wikipedia article to another, one interesting link at a time.</p>
      </div>
      <div className="challenge-card">
        <div className="card-heading">
          <div>
            <div className="eyebrow">YOUR NEXT JOURNEY</div>
            <h2>Choose two ideas</h2>
          </div>
          <span className="route-icon"><Compass size={21}/></span>
        </div>
        <div className="selection-row">
          <div className="selection-info">
            <span className="selection-label"><i className="route-dot from"/> STARTING FROM</span>
            <strong>{start}</strong>
          </div>
          <button className="quiet-button" onClick={() => randomize('start')} disabled={!!randomLoading}>
            {randomLoading === 'start' ? <span className="spinner small"/> : <Shuffle size={15}/>} Random
          </button>
        </div>
        <div className="route-line"><span/><span className="route-arrow"><ArrowRight size={15}/></span><span/></div>
        <div className="selection-row">
          <div className="selection-info">
            <span className="selection-label"><i className="route-dot to"/> FIND YOUR WAY TO</span>
            <strong>{target}</strong>
          </div>
          <button className="quiet-button" onClick={() => randomize('target')} disabled={!!randomLoading}>
            {randomLoading === 'target' ? <span className="spinner small"/> : <Shuffle size={15}/>} Random
          </button>
        </div>
        {startEqualsTarget && <p className="inline-error">Pick two different articles to begin.</p>}
        <button className="primary-button start-button" disabled={start.toLocaleLowerCase() === target.toLocaleLowerCase() || !!randomLoading} onClick={startGame}>
          Start exploring <ArrowRight size={17}/>
        </button>
        <div className="search-block">
          <div className="search-label"><Search size={15}/> Or pick an article by name</div>
          <form className="search-form" onSubmit={doSearch}>
            <input aria-label="Search Wikipedia articles" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. The Great Wave off Kanagawa"/>
            <button disabled={searching || !search.trim()} aria-label="Search">{searching ? <span className="spinner small"/> : <Search size={17}/>}</button>
          </form>
          {(searching || searchResults.length > 0) && (
            <div className="search-results">
              <div className="result-tabs">
                <button className={searchFor === 'start' ? 'active' : ''} onClick={() => setSearchFor('start')}>Set as start</button>
                <button className={searchFor === 'target' ? 'active' : ''} onClick={() => setSearchFor('target')}>Set as destination</button>
              </div>
              {searchResults.map((r) => (
                <button key={r.pageid} className="search-result" onClick={() => choose(r.title)}>
                  <span><b>{r.title}</b><small>{r.snippet.replace(/<[^>]*>/g, '')}</small></span><ArrowRight size={15}/>
                </button>
              ))}
            </div>
          )}
          {searchError && <p className="inline-error">{searchError}</p>}
        </div>
        <div className="preset-wrap">
          <span className="preset-label">NEED A PLACE TO START?</span>
          <div className="presets">{presets.map(([a, b]) => <button key={a} onClick={() => { setStart(a); setTarget(b); }}>{a} <span>→</span> {b}</button>)}</div>
        </div>
      </div>
      <div className="landing-foot">
        <span><span className="live-dot"/> Powered by the Wikipedia API</span>
        <span>Made for the joy of getting a little lost.</span>
      </div>
    </section>
  );
}
