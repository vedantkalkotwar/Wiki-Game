import React from 'react';
import { createRoot } from 'react-dom/client';
import { BookOpen, Moon, Sun } from 'lucide-react';
import './styles.css';
import { useGame } from './useGame';
import { Landing } from './components/Landing';
import { GameBar } from './components/GameBar';
import { PathPanel } from './components/PathPanel';
import { Reader } from './components/Reader';
import { VictoryModal } from './components/VictoryModal';

function App() {
  const {
    start, setStart, target, setTarget, screen, path, frame, loading,
    loadingMessage, error, randomLoading, search, setSearch, searching,
    searchError, searchResults, searchFor, setSearchFor, victory, dark, setDark,
    notice, setNotice, steps, current, isVictory, startEqualsTarget, presets,
    startGame, resetGame, goHome, back, jumpTo, retry, randomize,
    doSearch, choose, share,
  } = useGame();

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" onClick={(e) => { e.preventDefault(); goHome(); }}>
          <span className="brand-mark"><BookOpen size={19}/></span><span>Wikipedia <b>Race</b></span>
        </a>
        <div className="top-actions">
          <span className="top-note">A little journey through knowledge</span>
          <button className="icon-button" aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`} title="Toggle theme" onClick={() => setDark(!dark)}>
            {dark ? <Sun size={18}/> : <Moon size={18}/>}
          </button>
        </div>
      </header>
      {screen === 'home' ? (
        <Landing
          start={start} target={target} setStart={setStart} setTarget={setTarget}
          startEqualsTarget={startEqualsTarget}
          randomLoading={randomLoading} randomize={randomize} presets={presets} startGame={startGame}
          search={search} setSearch={setSearch} searching={searching}
          searchError={searchError} searchResults={searchResults} searchFor={searchFor} setSearchFor={setSearchFor}
          doSearch={doSearch} choose={choose}
        />
      ) : (
        <section className="game-screen">
          <GameBar start={start} target={target} steps={steps} path={path} loading={loading} onBack={back} onReset={resetGame} onNewGame={goHome}/>
          <div className="workspace">
            <PathPanel path={path} onJumpTo={jumpTo}/>
            <Reader current={current} frame={frame} loading={loading} loadingMessage={loadingMessage} error={error} onRetry={retry} target={target}/>
          </div>
        </section>
      )}
      {isVictory && (
        <VictoryModal
          start={start} target={target} steps={steps} path={path}
          onClose={() => setVictory(false)}
          onPlayAgain={resetGame}
          onNewChallenge={goHome}
          onCopyResult={share}
        />
      )}
      {notice && (
        <div className="toast" role="status">
          {notice.length > 140 ? 'Could not copy. Your result: ' : ''}
          {notice.length > 140 ? notice.slice(0, 140) + '…' : notice}
        </div>
      )}
      <footer className="app-footer">
        <span>Wikipedia Race</span>
        <span>An independent project · Content from <a href="https://en.wikipedia.org" target="_blank" rel="noreferrer">Wikipedia</a></span>
      </footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App/>);
