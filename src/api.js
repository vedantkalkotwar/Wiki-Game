const API = 'https://en.wikipedia.org/w/api.php';

const params = (values) => new URLSearchParams({ ...values, origin: '*' });

export async function api(values, signal) {
  const response = await fetch(`${API}?${params({ format: 'json', ...values })}`, { signal });
  if (!response.ok) throw new Error(response.status === 429 ? 'Wikipedia is receiving too many requests. Please wait a moment and try again.' : 'Wikipedia could not be reached. Check your connection and try again.');
  const json = await response.json();
  if (json.error) throw new Error(json.error.info || 'Wikipedia returned an error.');
  return json;
}

export async function randomArticle(signal) {
  const data = await api({ action: 'query', generator: 'random', grnnamespace: 0, grnlimit: 1, prop: 'info', inprop: 'url' }, signal);
  const page = Object.values(data.query?.pages || {})[0];
  if (!page) throw new Error('No article was found. Please try again.');
  return page.title;
}

export async function searchArticles(term, signal) {
  const data = await api({ action: 'query', list: 'search', srsearch: term, srnamespace: 0, srlimit: 6, formatversion: 2 }, signal);
  return data.query?.search || [];
}

export const normalize = (s) => (s || '').normalize('NFKC').replaceAll('_', ' ').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
