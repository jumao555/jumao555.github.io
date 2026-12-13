import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../lib/useMediaQuery';

interface TypewriterProps {
  phrases: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseMs?: number;
}

/** 打字机轮播：逐字打出 → 停顿 → 逐字删除 → 下一句 */
export function Typewriter({
  phrases,
  typingSpeed = 95,
  deletingSpeed = 40,
  pauseMs = 2200,
}: TypewriterProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reducedMotion || phrases.length === 0) return;
    const current = phrases[index % phrases.length];

    let delay = deleting ? deletingSpeed : typingSpeed;
    if (!deleting && text === current) delay = pauseMs;
    else if (deleting && text === '') delay = 380;

    const timer = window.setTimeout(() => {
      if (!deleting && text === current) {
        setDeleting(true);
      } else if (deleting && text === '') {
        setDeleting(false);
        setIndex((i) => (i + 1) % phrases.length);
      } else {
        const nextLength = text.length + (deleting ? -1 : 1);
        setText(current.slice(0, nextLength));
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [text, deleting, index, phrases, reducedMotion, typingSpeed, deletingSpeed, pauseMs]);

  if (reducedMotion) return <span>{phrases[0]}</span>;

  return (
    <span aria-label={phrases[0]}>
      <span aria-hidden="true">{text}</span>
      <span className="typewriter-caret" aria-hidden="true" />
    </span>
  );
}
