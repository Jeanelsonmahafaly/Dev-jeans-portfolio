import { useEffect, useState } from 'react';

const CHARSET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ<>/{}';

const scramble = (text: string, settled: number) =>
  Array.from(text, (char, index) =>
    index < settled || char === ' ' ? char : CHARSET[Math.floor(Math.random() * CHARSET.length)],
  ).join('');

interface ScrambleTextProps {
  text: string;
  /** Durée du décodage, en millisecondes. */
  duration?: number;
  disabled?: boolean;
}

/** Texte « décodé » lettre par lettre. La place du texte final est réservée. */
const ScrambleText = ({ text, duration = 500, disabled = false }: ScrambleTextProps) => {
  const [display, setDisplay] = useState(() => (disabled ? text : scramble(text, 0)));

  useEffect(() => {
    if (disabled) {
      setDisplay(text);
      return;
    }
    let frame = 0;
    let start = 0;
    let lastSwap = 0;
    const step = (now: number) => {
      if (!start) start = now;
      const progress = Math.min(1, (now - start) / duration);
      // Les caractères aléatoires changent toutes les 40 ms, pas à chaque image.
      if (progress === 1 || now - lastSwap > 40) {
        lastSwap = now;
        setDisplay(scramble(text, Math.floor(progress * text.length)));
      }
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [text, duration, disabled]);

  return (
    <span className="relative block min-w-0 overflow-hidden whitespace-nowrap">
      <span className="sr-only">{text}</span>
      <span className="invisible" aria-hidden="true">
        {text}
      </span>
      <span className="absolute inset-0" aria-hidden="true">
        {display}
      </span>
    </span>
  );
};

export default ScrambleText;
