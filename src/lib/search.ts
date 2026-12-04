/** Lower case, without accents: "échéancier" is found by typing "echeancier". */
const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** True when every word of the query is in the text. An empty query matches everything. */
export function matches(text: string, query: string) {
  const haystack = fold(text);
  return fold(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}
