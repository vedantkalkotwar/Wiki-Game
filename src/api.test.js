import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { normalize, api, randomArticle, searchArticles } from './api';

const baseFetch = global.fetch;

beforeEach(() => {
  global.fetch = vi.fn();
});

afterEach(() => {
  global.fetch = baseFetch;
  vi.restoreAllMocks();
});

describe('normalize', () => {
  it('collapses whitespace and lowercases', () => {
    expect(normalize('  Albert   Einstein  ')).toBe('albert einstein');
  });

  it('converts underscores to spaces', () => {
    expect(normalize('Black_hole')).toBe('black hole');
  });

  it('handles null/undefined', () => {
    expect(normalize(null)).toBe('');
    expect(normalize(undefined)).toBe('');
  });
});

describe('api', () => {
  it('throws on non-ok response', async () => {
    global.fetch.mockResolvedValueOnce(new Response('', { status: 429 }));
    await expect(api({ action: 'query' })).rejects.toThrow(/too many requests/);
  });

  it('throws on json error', async () => {
    global.fetch.mockResolvedValueOnce(new Response(JSON.stringify({ error: { info: 'boom' } }), { status: 200, headers: { 'content-type': 'application/json' } }));
    await expect(api({ action: 'query' })).rejects.toThrow('boom');
  });
});
