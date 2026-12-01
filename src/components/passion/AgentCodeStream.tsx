import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { chunkTokens, highlightCode, type CodeLanguage } from '@/lib/syntaxHighlight';

type Status = 'analyzing' | 'generating' | 'streaming' | 'done';

interface AgentCodeStreamProps {
  file: string;
  language: CodeLanguage;
  code: string;
  /** Nombre de lignes réservées : l'éditeur garde la même hauteur d'un onglet à l'autre. */
  rows: number;
  /** La séquence démarre quand `play` devient vrai. */
  play: boolean;
  reducedMotion: boolean;
  onComplete: () => void;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** Délais irréguliers entre les blocs, ramenés à une durée totale de 1,5 à 2,5 s. */
const buildDelays = (count: number) => {
  const delays = Array.from({ length: count }, () => rand(20, 58));
  const total = delays.reduce((sum, delay) => sum + delay, 0);
  const ratio = total > 2400 ? 2400 / total : total < 1500 ? 1500 / total : 1;
  return delays.map((delay) => Math.min(70, Math.max(20, delay * ratio)));
};

/** Mini-éditeur où un agent IA « réfléchit », génère le code puis le valide. */
const AgentCodeStream = ({
  file,
  language,
  code,
  rows,
  play,
  reducedMotion,
  onComplete,
}: AgentCodeStreamProps) => {
  const { t } = useTranslation();
  const lines = useMemo(() => highlightCode(code, language), [code, language]);
  const blocks = useMemo(() => chunkTokens(lines), [lines]);

  const [status, setStatus] = useState<Status>(reducedMotion ? 'done' : 'analyzing');
  const [shown, setShown] = useState(reducedMotion ? blocks.length : 0);
  const [seconds, setSeconds] = useState<number | null>(null);

  const scrollerRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  useEffect(() => {
    if (!play) return;
    if (reducedMotion) {
      setShown(blocks.length);
      setStatus('done');
      setSeconds(null);
      completeRef.current();
      return;
    }

    const timers: number[] = [];
    const later = (callback: () => void, delay: number) => {
      timers.push(window.setTimeout(callback, delay));
    };
    const delays = buildDelays(blocks.length);
    const startedAt = performance.now();

    const finish = () => {
      setSeconds((performance.now() - startedAt) / 1000);
      setStatus('done');
      completeRef.current();
    };
    const stream = (index: number) => {
      setStatus('streaming');
      setShown(index + 1);
      if (index + 1 < blocks.length) later(() => stream(index + 1), delays[index]);
      else later(finish, 180);
    };

    setStatus('analyzing');
    setShown(0);
    const thinking = rand(600, 900);
    later(() => setStatus('generating'), thinking * 0.45);
    later(() => stream(0), thinking);

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [play, reducedMotion, blocks]);

  const done = status === 'done';
  const cursorLine = shown > 0 ? blocks[shown - 1].line : 0;

  // Sur écran étroit, le défilement horizontal suit le curseur.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const cursor = cursorRef.current;
    if (done || !cursor) {
      scroller.scrollLeft = 0;
      return;
    }
    const position = cursor.offsetLeft + 24;
    scroller.scrollLeft = Math.max(0, position - scroller.clientWidth);
  }, [shown, done]);

  const statusText = done
    ? t('hero.agent.done')
    : status === 'analyzing'
      ? t('hero.agent.analyzing')
      : t('hero.agent.generating');

  return (
    <div className={`agent-editor${done && !reducedMotion ? ' agent-editor--validated' : ''}`}>
      <div className="agent-editor__bar">
        <span className="agent-editor__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="agent-editor__file">{file}</span>
        <span className="agent-editor__badge">
          <span aria-hidden="true">✦</span> {t('hero.agent.badge')}
          <i aria-hidden="true" />
        </span>
      </div>

      <div className="agent-editor__status">
        {done ? (
          <span key="done" className="agent-status agent-status--done">
            <span aria-hidden="true">✓</span> {statusText}
          </span>
        ) : (
          <span key={statusText} className="agent-status">
            <span className="agent-status__spark" aria-hidden="true">
              ✦
            </span>
            <span className="agent-status__shimmer">{statusText}</span>
          </span>
        )}
      </div>

      <div ref={scrollerRef} className="agent-editor__code" style={{ ['--agent-rows' as string]: rows }} aria-hidden="true">
        {Array.from({ length: rows }, (_, line) => {
          const started = done ? line < lines.length : line <= cursorLine;
          const writing = !done && line === cursorLine;
          return (
            <div key={line} className={`agent-line${writing ? ' agent-line--writing' : ''}`}>
              <span className="agent-line__number">{started ? line + 1 : ''}</span>
              <code>
                {blocks.map((block, index) =>
                  block.line === line && index < shown ? (
                    <span key={index} className={reducedMotion ? undefined : 'agent-block'}>
                      {block.tokens.map((token, part) => (
                        <span key={part} className={`agent-token agent-token--${token.kind}`}>
                          {token.text}
                        </span>
                      ))}
                    </span>
                  ) : null,
                )}
              </code>
              {writing && (
                <span ref={cursorRef} className="agent-cursor">
                  ▍
                </span>
              )}
            </div>
          );
        })}
      </div>
      <pre className="sr-only">{code}</pre>

      <div className="agent-editor__footer">
        <span className={done ? 'agent-editor__summary agent-editor__summary--visible' : 'agent-editor__summary'}>
          {done && (
            <>
              <span aria-hidden="true">✓</span> {t('hero.agent.lines', { total: lines.length })}
              {seconds !== null && ` · ${seconds.toFixed(1)} s`}
            </>
          )}
        </span>
        <span>{language}</span>
      </div>
    </div>
  );
};

export default AgentCodeStream;
