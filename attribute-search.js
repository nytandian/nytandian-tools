// Attribute search pattern used on nytandian.com (simplified, standalone).
// Idea: a free-text query like "flushing young table shower" is parsed into
// structured conditions (region / age band / service) by longest-match against
// a vocabulary; remaining text matches names. Results rank by per-term
// recency first, then score — fresh mentions beat stale volume.
function parseQuery(text, vocab) {
  const conditions = [];
  let rest = " " + text.toLowerCase() + " ";
  for (const term of [...vocab].sort((a, b) => b.word.length - a.word.length)) {
    if (rest.includes(term.word)) {
      conditions.push(term);
      rest = rest.replace(term.word, " ");
    }
  }
  return { conditions, nameText: rest.trim() };
}
function rank(items, conditions) {
  return items
    .map(it => ({
      it,
      matched: conditions.filter(c => it.tags.includes(c.tag)),
      lastMention: Math.max(0, ...conditions.map(c => it.termDates[c.tag] || 0)),
    }))
    .filter(r => r.matched.length === conditions.length)
    .sort((a, b) => b.lastMention - a.lastMention);
}
module.exports = { parseQuery, rank };
