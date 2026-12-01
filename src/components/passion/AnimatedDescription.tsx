const KEYWORDS = [
  'Entity Framework Core',
  'Entity Framework',
  'ASP.NET Core',
  'Machine Learning',
  'Deep Learning',
  'Edge Computing',
  'Raspberry Pi',
  'Pipelines de données',
  'Data pipelines',
  'APIs REST',
  'REST APIs',
  'microservices',
  'LangChain',
  'Arduino',
  'Azure',
  'CI/CD',
  'ESP32',
  'IoT',
  'LLM',
  'RAG',
];

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const KEYWORD_PATTERN = new RegExp(`\\b(?:${KEYWORDS.map(escape).join('|')})\\b`, 'gi');

/** Découpe un mot en fragments normaux et fragments « mot-clé ». */
const renderWord = (word: string, offset: number, ranges: [number, number][]) => {
  const parts: JSX.Element[] = [];
  let cursor = 0;
  for (const [start, end] of ranges) {
    const from = Math.max(start - offset, cursor);
    const to = Math.min(end - offset, word.length);
    if (to <= from) continue;
    if (from > cursor) parts.push(<span key={cursor}>{word.slice(cursor, from)}</span>);
    parts.push(
      <span key={from} className="font-medium text-[#10b981]">
        {word.slice(from, to)}
      </span>,
    );
    cursor = to;
  }
  if (cursor < word.length) parts.push(<span key={cursor}>{word.slice(cursor)}</span>);
  return parts;
};

/** Description révélée mot par mot, mots-clés en vert. */
const AnimatedDescription = ({ text, animate }: { text: string; animate: boolean }) => {
  const ranges = Array.from(text.matchAll(KEYWORD_PATTERN), (match): [number, number] => [
    match.index ?? 0,
    (match.index ?? 0) + match[0].length,
  ]);

  let offset = 0;
  let wordIndex = 0;
  return (
    <>
      {text.split(/(\s+)/).map((piece) => {
        const start = offset;
        offset += piece.length;
        if (!piece.trim()) return piece;
        const delay = 80 + wordIndex++ * 25;
        return (
          <span
            key={start}
            className={animate ? 'passion-word' : undefined}
            style={animate ? { animationDelay: `${delay}ms` } : undefined}
          >
            {renderWord(piece, start, ranges)}
          </span>
        );
      })}
    </>
  );
};

export default AnimatedDescription;
