const indexes = new Map();
/** Cache only successful, validated public indexes; aborted/failed loads remain retryable. */
export async function loadSearchIndex(url, { signal, fetcher = fetch } = {}) {
  if (indexes.has(url)) return indexes.get(url);
  const response = await fetcher(url, { signal, cache: 'force-cache', credentials: 'omit' });
  if (!response.ok) throw new Error('Search index unavailable');
  const documents = await response.json();
  if (!Array.isArray(documents) || !documents.every(doc => doc && ['lesson','term','project'].includes(doc.type) && ['id','title','path','body'].every(key => typeof doc[key] === 'string'))) throw new Error('Invalid search index');
  indexes.set(url, documents);
  return documents;
}
