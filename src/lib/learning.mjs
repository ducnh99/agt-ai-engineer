export function normalizeSearch(value) {
  return String(value).toLocaleLowerCase().replaceAll('đ', 'd').normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const preparedDocuments = new WeakMap();
export function searchContent(documents, query) {
  const normalized = normalizeSearch(query).slice(0, 200);
  if (!normalized) return [];
  const words = [...new Set(normalized.split(/\s+/))];
  return documents.flatMap(doc => {
    let prepared=preparedDocuments.get(doc);
    if(!prepared){prepared={title:normalizeSearch(doc.title),body:normalizeSearch(doc.body)};preparedDocuments.set(doc,prepared);}
    const {title,body}=prepared;
    if (!words.every(word => title.includes(word) || body.includes(word))) return [];
    const paragraphs = doc.body.split('\n');
    const snippet = paragraphs.find(p => words.every(w => normalizeSearch(p).includes(w))) || paragraphs.find(p => words.some(w => normalizeSearch(p).includes(w))) || paragraphs[0];
    return [{ ...doc, body: undefined, snippet: snippet.slice(0, 280), score: (title.includes(normalized) ? 20 : 0) + words.reduce((sum, word) => sum + (title.includes(word) ? 6 : 1), 0) }];
  }).sort((a,b) => b.score-a.score || a.title.localeCompare(b.title));
}

export function confusionMetrics(rows, threshold) {
  const counts = { tp: 0, fp: 0, fn: 0, tn: 0 };
  rows.forEach(({ score, actual }) => {
    const predicted = score >= threshold;
    counts[actual ? (predicted ? 'tp' : 'fn') : (predicted ? 'fp' : 'tn')]++;
  });
  return { ...counts, precision: counts.tp + counts.fp ? counts.tp / (counts.tp+counts.fp) : null, recall: counts.tp + counts.fn ? counts.tp / (counts.tp+counts.fn) : null, coverage: rows.length ? (counts.tp+counts.fp)/rows.length : 0 };
}
export function vectorMetrics(query, document) {
  const norm = values => Math.hypot(...values);
  const denominator = norm(query)*norm(document);
  return { cosine: denominator ? query.reduce((sum,x,i)=>sum+x*document[i],0)/denominator : null, distance: Math.hypot(...query.map((x,i)=>x-document[i])) };
}
export function estimateBudget({ rate, seconds, daily, inputTokens, outputTokens, inputRate, outputRate }) {
  return { concurrency: rate*seconds, dailyCost: daily * (inputTokens*inputRate + outputTokens*outputRate)/1_000_000 };
}
export function safeArtifactUrl(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password && value.length <= 2000 ? url.href : '';
  } catch { return ''; }
}

export function validatePractice(value, catalog) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const result = {};
  for (const [id, milestones] of Object.entries(catalog)) {
    const entry = value[id];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const completed = {};
    if (entry.completed && typeof entry.completed === 'object')
      for (const key of milestones) if (Object.hasOwn(entry.completed,key) && entry.completed[key] === true) completed[key] = true;
    result[id] = { completed, artifactUrl: typeof entry.artifactUrl === 'string' ? safeArtifactUrl(entry.artifactUrl) : '' };
  }
  return result;
}
