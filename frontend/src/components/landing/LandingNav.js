import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { LuMenu, LuX } from 'react-icons/lu';
import Brand from '../Brand';
import { Button } from '../ui';
import { DUR, GLIDE, Stagger, StaggerItem, enter, leave } from '../../motion';

export const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
];

const useActiveSection = () => {
  const [active, setActive] = useState('home');
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach(({ isIntersecting, target }) => {
        // Clear on exit too: some sections have no nav link
        setActive((current) => (isIntersecting ? target.id : current === target.id ? '' : current));
      }),
      { rootMargin: '-40% 0px -55% 0px' }
    );
    NAV_LINKS.forEach(({ href }) => {
      const section = document.querySelector(href);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);
  return active;
};

/** One yellow line that travels: to the link under the mouse, otherwise to the section being read. */
const NavLinks = ({ active }) => {
  const links = useRef({});
  const [hovered, setHovered] = useState('');
  const [line, setLine] = useState(null);
  const target = hovered || active;

  useLayoutEffect(() => {
    const measure = () => {
      const node = links.current[target];
      if (node?.offsetWidth) setLine({ x: node.offsetLeft + 14, width: node.offsetWidth - 28 });
    };
    measure();
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener('resize', measure);
  }, [target]);

  return (
    <nav className="relative hidden items-center gap-1 lg:flex" aria-label="Main" onMouseLeave={() => setHovered('')}>
      {NAV_LINKS.map(({ href, label }) => {
        const id = href.slice(1);
        return (
          <a
            key={href}
            ref={(node) => { links.current[id] = node; }}
            href={href}
            aria-current={active === id ? 'true' : undefined}
            onMouseEnter={() => setHovered(id)}
            className={`rounded-md px-3.5 py-2 text-[15px] font-semibold transition-colors duration-hover ${target === id ? 'text-ink-900' : 'text-ink-600'}`}
          >
            {label}
          </a>
        );
      })}
      {line && (
        <motion.span
          className="pointer-events-none absolute bottom-0.5 left-0 h-[3px] rounded-full bg-sarson-400"
          initial={false}
          animate={{ ...line, opacity: target ? 1 : 0 }}
          transition={{ ...GLIDE, opacity: { duration: DUR.hover } }}
          aria-hidden="true"
        />
      )}
    </nav>
  );
};

const MenuButton = ({ open, onClick, className }) => (
  <button type="button" className={`icon-btn ${className}`} onClick={onClick} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
    <motion.span key={open} className="text-2xl" initial={{ opacity: 0, rotate: open ? -60 : 60 }} animate={{ opacity: 1, rotate: 0 }} transition={enter(DUR.hover)}>
      {open ? <LuX /> : <LuMenu />}
    </motion.span>
  </button>
);

const LandingNav = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection();
  const toggle = () => setOpen((current) => !current);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => (e.key === 'Escape' || e.type === 'resize') && setOpen(false);
    window.addEventListener('keydown', close);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('keydown', close);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div
        className={`absolute inset-0 bg-white/85 shadow-[0_1px_0_rgba(22,35,79,.08),0_6px_20px_-12px_rgba(22,35,79,.25)] backdrop-blur-md transition-opacity duration-300 ${scrolled || open ? 'opacity-100' : 'opacity-0'}`}
        aria-hidden="true"
      />
      <div className="relative mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <a href="#home" aria-label="GramSathi, back to top" className="rounded-lg"><Brand /></a>
        <NavLinks active={active} />
        <div className="hidden items-center gap-2 sm:flex">
          <Button as={Link} to="/login" variant="quiet">Log in</Button>
          <Button as={Link} to="/register">Get started</Button>
          <MenuButton open={open} onClick={toggle} className="lg:hidden" />
        </div>
        <MenuButton open={open} onClick={toggle} className="sm:hidden" />
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-72px)] origin-top overflow-y-auto border-t border-ink-100 bg-white px-5 pb-6 pt-2 shadow-float sm:px-8 lg:hidden"
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0, transition: enter() }}
            exit={{ opacity: 0, y: -10, transition: leave() }}
          >
            <Stagger as="nav" play gap={0.04} aria-label="Main">
              {NAV_LINKS.map(({ href, label }) => (
                <StaggerItem as="a" key={href} href={href} onClick={() => setOpen(false)} className="block border-b border-ink-100 py-3.5 font-display text-xl font-semibold active:text-neel-600">{label}</StaggerItem>
              ))}
            </Stagger>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:hidden">
              <Button as={Link} to="/login" variant="secondary" size="lg">Log in</Button>
              <Button as={Link} to="/register" size="lg">Get started</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default LandingNav;
