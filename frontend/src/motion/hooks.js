import { useCallback, useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { toast } from 'react-toastify';
import { TICK_HOLD } from './tokens';

/**
 * True from the first time an element is on screen. Anything already scrolled past counts as seen,
 * so jumping down the page never leaves hidden content behind.
 */
// Any visible part counts by default: a share of a very tall block might never fit on a phone
export const useSeen = (ref, amount = 'some') => {
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount, margin: '100000px 0px -8% 0px' });
  return inView || reduced || !('IntersectionObserver' in window);
};

/** True only the first time `key` is shown in this browser tab, so introductions do not replay. */
export const useFirstVisit = (key) => {
  const storageKey = `gramsathi:intro:${key}`;
  const [first] = useState(() => {
    try { return !sessionStorage.getItem(storageKey); } catch (error) { return false; }
  });
  useEffect(() => {
    try { sessionStorage.setItem(storageKey, '1'); } catch (error) { /* Storage can be blocked; the intro just stays off. */ }
  }, [storageKey]);
  return first;
};

/** Like useSeen, but holds back for a moment so a card can land before its contents start to move. */
export const useCue = (ref, amount, hold = 280) => {
  const reduced = useReducedMotion();
  const seen = useSeen(ref, amount);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!seen) return undefined;
    const id = setTimeout(() => setReady(true), hold);
    return () => clearTimeout(id);
  }, [seen, hold]);
  return ready || reduced;
};

export const useMedia = (query) => {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const onChange = () => setMatches(list.matches);
    onChange();
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);
  return matches;
};

/** Pauses every `.loop` animation inside the element while it is off screen. Hidden tabs are paused by the browser. */
export const usePauseOffscreen = (ref) => {
  useEffect(() => {
    const node = ref.current;
    if (!node || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => node.toggleAttribute('data-paused', !entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
};

export const STAGES = ['Pending', 'In Progress', 'Resolved'];

/** GramSathi's signature: a complaint walking from Pending to Resolved once. Returns [stage, replay]. */
export const useStatusStory = (start, first = 1200, second = 2600) => {
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const timers = useRef([]);
  const play = useCallback(() => {
    timers.current.forEach(clearTimeout);
    setStage(0);
    timers.current = [setTimeout(() => setStage(1), first), setTimeout(() => setStage(2), second)];
  }, [first, second]);
  useEffect(() => {
    if (reduced) setStage(2);
    else if (start) play();
    return () => timers.current.forEach(clearTimeout);
  }, [reduced, start, play]);
  return [stage, play];
};

/**
 * Drives a form's button through idle, loading and done, with one message for each outcome.
 * `run` resolves to false on failure, which makes <Form> shake. `after` waits for the tick to be seen.
 */
export const useSave = () => {
  const [status, setStatus] = useState('idle');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const run = async (request, { success, failure, saved, after, surviveUnmount = false }) => {
    setStatus('loading');
    try {
      const result = await request();
      setStatus('done');
      if (success) toast.success(success);
      saved?.(result);
      if (after) {
        const id = setTimeout(() => after(result), TICK_HOLD);
        if (!surviveUnmount) timer.current = id;
      }
      return true;
    } catch (error) {
      setStatus('idle');
      toast.error(typeof failure === 'function' ? failure(error) : failure);
      return false;
    }
  };
  return { status, run, reset: () => setStatus('idle') };
};
