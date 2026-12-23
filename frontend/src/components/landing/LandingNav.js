import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LuMenu, LuX } from 'react-icons/lu';
import Brand from '../Brand';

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

const LandingNav = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection();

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
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${scrolled || open ? 'border-b border-ink-200/80 bg-white/90 backdrop-blur-md' : 'border-b border-transparent'}`}>
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <a href="#home" aria-label="GramSathi, back to top"><Brand /></a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV_LINKS.map(({ href, label }) => {
            const current = active === href.slice(1);
            return (
              <a
                key={href}
                href={href}
                aria-current={current ? 'true' : undefined}
                className={`group relative px-3.5 py-2 text-[15px] font-semibold transition-colors ${current ? 'text-ink-900' : 'text-ink-600 hover:text-ink-900'}`}
              >
                {label}
                <span className={`absolute inset-x-3.5 bottom-0.5 h-[3px] origin-left rounded-full bg-sarson-400 transition-transform duration-300 ${current ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 sm:flex">
          <Link to="/login" className="btn btn-quiet">Log in</Link>
          <Link to="/register" className="btn btn-primary">Get started</Link>
          <button type="button" className="icon-btn lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
            {open ? <LuX className="text-2xl" /> : <LuMenu className="text-2xl" />}
          </button>
        </div>
        <button type="button" className="icon-btn sm:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <LuX className="text-2xl" /> : <LuMenu className="text-2xl" />}
        </button>
      </div>

      {open && (
        <div className="max-h-[calc(100dvh-72px)] animate-fade-in overflow-y-auto border-t border-ink-100 bg-white px-5 pb-6 pt-2 sm:px-8 lg:hidden">
          <nav aria-label="Main">
            {NAV_LINKS.map(({ href, label }) => (
              <a key={href} href={href} onClick={() => setOpen(false)} className="block border-b border-ink-100 py-3.5 font-display text-xl font-semibold">{label}</a>
            ))}
          </nav>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:hidden">
            <Link to="/login" className="btn btn-secondary btn-lg">Log in</Link>
            <Link to="/register" className="btn btn-primary btn-lg">Get started</Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default LandingNav;
