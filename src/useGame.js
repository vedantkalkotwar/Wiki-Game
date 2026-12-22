import { useCallback, useEffect, useRef, useState } from 'react';
import { api, randomArticle, searchArticles, normalize } from './api';

const presets = [
  ['Albert Einstein', 'Black hole'],
  ['Coffee', 'Tea'],
  ['Moon', 'Tides'],
  ['Beyoncé', 'Grammy Awards'],
];

const wikiSrc = (title) => `/wiki/${encodeURIComponent(title.replaceAll(' ', '_'))}`;

export function useGame() {
  const [start, setStart] = useState('Albert Einstein');
  const [target, setTarget] = useState('Black hole');
  const [screen, setScreen] = useState('home');
  const [path, setPath] = useState([]);
  const [frame, setFrame] = useState({ src: '', key: 0 });
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Finding your next page…');
  const [error, setError] = useState('');
  const [randomLoading, setRandomLoading] = useState('');
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchFor, setSearchFor] = useState('start');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [victory, setVictory] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('wiki-race-theme') === 'dark');
  const [notice, setNotice] = useState('');

  const searchReq = useRef(0);
  const startRef = useRef(start);
  const pathRef = useRef(path);
  const targetRef = useRef(target);
  const pendingRef = useRef(null); // set when WE reload the iframe, so it isn't counted as a step
  const wonRef = useRef(false);
  const gameOverRef = useRef(false); // once true, stop counting steps / appending to path
  targetRef.current = target;

  const steps = Math.max(0, path.length - 1);
  const current = path[path.length - 1];
  const startEqualsTarget = normalize(start) === normalize(target);
  const isVictory = victory && wonRef.current;

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('wiki-race-theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    const id = setTimeout(() => setNotice(''), 2800);
    return () => clearTimeout(id);
  }, [notice]);

  useEffect(() => {
    pathRef.current = path;
  }, [path]);

  // Every page the iframe shows (including links the player clicks inside it) reports its title here.
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.data?.type !== 'page' || !e.data.title) return;
      const title = String(e.data.title).replaceAll('_', ' ');
      const pending = pendingRef.current;
      const old = pathRef.current;
      let next;
      if (pending) {
        pendingRef.current = null;
        next = pending.path.length ? [...pending.path.slice(0, -1), title] : [title];
        if (next.length === 1) startRef.current = title;
      } else {
        if (old.length && normalize(old[old.length - 1]) === normalize(title)) { setLoading(false); return; } // reload / same page
        next = [...old, title];
      }
      pathRef.current = next;
      setPath(next);
      setLoading(false);
      setError('');
      if (gameOverRef.current && !pending) { setLoading(false); return; } // game already won — stop counting
      if (!pending && normalize(title) === normalize(targetRef.current)) {
        gameOverRef.current = true;
        wonRef.current = true;
        setVictory(true);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // If a reload never reports back (bad title, proxy down), stop the spinner and show an error.
  useEffect(() => {
    if (screen !== 'game' || !loading) return;
    const id = setTimeout(() => { setLoading(false); setError('The page did not load. Make sure the dev server (or Vercel function) is running, then try again.'); }, 15000);
    return () => clearTimeout(id);
  }, [loading, frame.key, screen]);

  const loadFrame = useCallback((title, nextPath, message) => {
    pendingRef.current = { path: nextPath };
    setLoadingMessage(message);
    setLoading(true);
    setError('');
    setFrame((f) => ({ src: wikiSrc(title), key: f.key + 1 }));
  }, []);

  const clearWin = useCallback(() => { setVictory(false); wonRef.current = false; gameOverRef.current = false; }, []);

  const startGame = useCallback(() => {
    setScreen('game');
    clearWin();
    pathRef.current = [];
    setPath([]);
    startRef.current = start;
    loadFrame(start, [], 'Loading article…');
  }, [start, clearWin, loadFrame]);

  const resetGame = useCallback(() => {
    clearWin();
    pathRef.current = [];
    setPath([]);
    loadFrame(startRef.current, [], 'Loading article…');
  }, [clearWin, loadFrame]);

  const goHome = useCallback(() => {
    pendingRef.current = null;
    pathRef.current = [];
    setPath([]);
    setLoading(false);
    setError('');
    clearWin();
    setFrame({ src: '', key: 0 });
    setScreen('home');
  }, [clearWin]);

  const back = useCallback(() => {
    const p = pathRef.current;
    if (p.length < 2 || loading) return;
    const prev = p.slice(0, -1);
    clearWin();
    loadFrame(prev[prev.length - 1], prev, 'Returning to the previous page…');
  }, [clearWin, loading, loadFrame]);

  const jumpTo = useCallback((i) => {
    if (loading) return;
    const p = pathRef.current.slice(0, i + 1);
    clearWin();
    loadFrame(p[p.length - 1], p, 'Returning to that page…');
  }, [loading, clearWin, loadFrame]);

  const retry = useCallback(() => {
    const p = pathRef.current;
    loadFrame(p.length ? p[p.length - 1] : startRef.current, p, 'Loading article…');
  }, [loadFrame]);

  const randomize = async (which) => {
    setRandomLoading(which);
    try {
      let next = await randomArticle();
      if (normalize(next) === normalize(which === 'start' ? target : start)) next = await randomArticle();
      if (normalize(next) === normalize(which === 'start' ? target : start)) throw new Error('The random article matched the other selection. Please try again.');
      (which === 'start' ? setStart : setTarget)(next);
    } catch (e) { setSearchError(e.message); }
    finally { setRandomLoading(''); }
  };

  const doSearch = async (e) => {
    e?.preventDefault();
    if (!search.trim()) return;
    const id = ++searchReq.current; setSearching(true); setSearchError(''); setSearchResults([]);
    try { const rows = await searchArticles(search.trim()); if (id === searchReq.current) setSearchResults(rows); }
    catch (e) { if (id === searchReq.current) setSearchError(e.message); }
    finally { if (id === searchReq.current) setSearching(false); }
  };

  const choose = (title) => {
    (searchFor === 'start' ? setStart : setTarget)(title);
    setSearchResults([]); setSearch(''); setSearchError('');
  };

  const share = async () => {
    const summary = `Wikipedia Race: ${startRef.current} → ${target}\n${steps} ${steps === 1 ? 'step' : 'steps'}\nPath: ${path.join(' → ')}`;
    try { await navigator.clipboard.writeText(summary); setNotice('Result copied to clipboard.'); }
    catch { setNotice(summary); }
  };

  return {
    // state
    start, setStart, target, setTarget, screen, setScreen, path, frame, loading,
    loadingMessage, error, randomLoading, search, setSearch, searchResults, searchFor, setSearchFor,
    searching, searchError, victory, dark, setDark, notice, setNotice,
    // derived
    steps, current, isVictory, gameOver: gameOverRef.current, startEqualsTarget, presets,
    // actions
    loadFrame, clearWin, startGame, resetGame, goHome, back, jumpTo, retry,
    randomize, doSearch, choose, share,
  };
}
