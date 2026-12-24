import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { TICK_HOLD } from '../motion';

/**
 * Follows each status change from press to tick, so any list of complaints behaves the same way.
 * Nothing on the page changes until the server agrees; if it refuses, the button simply returns.
 */
export const useComplaintActions = (setComplaints) => {
  const [acting, setActing] = useState({});
  const [glowing, setGlowing] = useState(null);
  const alive = useRef(true);
  const glowTimer = useRef(null);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; clearTimeout(glowTimer.current); };
  }, []);

  const mark = (key, phase) => alive.current && setActing(({ [key]: _, ...rest }) => (phase ? { ...rest, [key]: phase } : rest));

  /** Shows a saved change on the page, with a glow when it means something was fixed. */
  const settle = (id, changes) => {
    setComplaints((list) => list.map((complaint) => (complaint._id === id ? { ...complaint, ...changes } : complaint)));
    if (changes.status !== 'Resolved') return;
    setGlowing(id);
    clearTimeout(glowTimer.current);
    glowTimer.current = setTimeout(() => setGlowing(null), 1700);
  };

  const change = async (id, changes, { request, success, failure, reload, linger = false }) => {
    const key = `${id}:${changes.status}`;
    mark(key, 'loading');
    try {
      await request();
    } catch (error) {
      mark(key, null);
      toast.error(failure);
      return;
    }
    mark(key, 'done');
    toast.success(success);
    if (linger) settle(id, changes);
    setTimeout(() => {
      if (!alive.current) return;
      mark(key, null);
      if (!linger) settle(id, changes);
      reload();
    }, linger ? TICK_HOLD * 2.5 : TICK_HOLD);
  };

  return { change, settle, glowing, phaseOf: (id, status) => acting[`${id}:${status}`] || 'idle' };
};
