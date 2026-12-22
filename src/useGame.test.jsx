import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import React from 'react';
import { useGame } from './useGame';

const TestHarness = () => {
  const { setStart, setTarget, path, steps, victory, isVictory, startGame } = useGame();

  return (
    <div>
      <button onClick={() => setStart('Article A')}>set-start</button>
      <button onClick={() => setTarget('Article B')}>set-target</button>
      <button onClick={() => startGame()}>start-game</button>
      <span data-testid="steps">{steps}</span>
      <span data-testid="victory">{isVictory ? 'true' : 'false'}</span>
      <span data-testid="path-length">{path.length}</span>
    </div>
  );
};

const postPageMessage = (title) => {
  act(() => {
    window.dispatchEvent(
      new MessageEvent('message', {
        data: { type: 'page', title },
        origin: window.location.origin,
      })
    );
  });
};

describe('useGame', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup();
  });

  it('counts steps as path length minus one', () => {
    render(<TestHarness />);

    fireEvent.click(screen.getByText('set-start'));
    fireEvent.click(screen.getByText('set-target'));
    fireEvent.click(screen.getByText('start-game'));

    // The starting page reports itself; path has 1 entry, so 0 steps.
    postPageMessage('Article A');
    expect(screen.getByTestId('steps').textContent).toBe('0');
    expect(screen.getByTestId('path-length').textContent).toBe('1');
    expect(screen.getByTestId('victory').textContent).toBe('false');

    // The player follows one link to a non-target page.
    postPageMessage('Article C');
    expect(screen.getByTestId('steps').textContent).toBe('1');
    expect(screen.getByTestId('path-length').textContent).toBe('2');
    expect(screen.getByTestId('victory').textContent).toBe('false');

    // The player follows another link to a non-target page.
    postPageMessage('Article D');
    expect(screen.getByTestId('steps').textContent).toBe('2');
    expect(screen.getByTestId('path-length').textContent).toBe('3');
    expect(screen.getByTestId('victory').textContent).toBe('false');
  });

  it('detects victory when the path reaches the target', () => {
    render(<TestHarness />);

    fireEvent.click(screen.getByText('set-start'));
    fireEvent.click(screen.getByText('set-target'));
    fireEvent.click(screen.getByText('start-game'));

    postPageMessage('Article A');
    expect(screen.getByTestId('victory').textContent).toBe('false');
    expect(screen.getByTestId('steps').textContent).toBe('0');

    // Reaching the target sets victory and steps = 1.
    postPageMessage('Article B');
    expect(screen.getByTestId('victory').textContent).toBe('true');
    expect(screen.getByTestId('steps').textContent).toBe('1');
    expect(screen.getByTestId('path-length').textContent).toBe('2');
  });
});
