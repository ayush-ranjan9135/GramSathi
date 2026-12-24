import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { LuArrowRight } from 'react-icons/lu';
import Brand from '../Brand';
import { CONTACTS, externalProps } from './About';
import { NAV_LINKS } from './LandingNav';
import { Button } from '../ui';
import { Reveal, usePauseOffscreen } from '../../motion';

const ROW_COLORS = ['#F5BC1E', '#2F8C52', '#DFA10B', '#4BA76B', '#F5BC1E', '#217141'];
const COUNT = 30;
const near = (i) => -1900 + (i * 5240) / COUNT;
const far = (i) => (420 + (i * 600) / COUNT) * 3 - 1440;

/** Strips of one colour, with their furrows. Each is drawn a little wide so neighbours never part as they lean. */
const ROWS = Array.from({ length: COUNT / 2.5 }, (_, band) => {
  const [from, to] = [band * 2.5, (band + 1) * 2.5];
  const furrows = Array.from({ length: 5 }, (__, i) => `M${far(from + i / 2)} 44L${near(from + i / 2)} 232`).join('');
  return {
    color: ROW_COLORS[band % ROW_COLORS.length],
    shape: `M${far(from)} 44L${far(to) + 6} 44L${near(to) + 70} 240L${near(from)} 240z`,
    furrows,
    lean: 1.4 + ((band * 5) % 4) * 0.35,
    pace: 15 + ((band * 3) % 5) * 2.5,
  };
});

/** Ploughed fields running to the horizon, with a slow light passing over them. */
const Fields = () => {
  const box = useRef(null);
  usePauseOffscreen(box);
  return (
    <div ref={box} className="relative overflow-hidden" aria-hidden="true">
      <svg viewBox="0 0 1440 230" preserveAspectRatio="xMidYMin slice" className="block h-[150px] w-full sm:h-[230px]">
        <path className="field-hill loop" d="M-60 40C60 22 180 12 260 14 420 18 420 20 640 26s520-22 860 6v202H-60z" fill="#1B5A35" />
        <rect y="44" width="1440" height="190" fill="#2F8C52" />
        {ROWS.map(({ color, shape, furrows, lean, pace }) => (
          <g key={shape} className="field-row loop" style={{ '--lean': lean, '--pace': `${pace}s` }}>
            <path fill={color} d={shape} />
            <path stroke="#0E1734" strokeOpacity=".13" strokeWidth="3" d={furrows} />
          </g>
        ))}
        <defs>
          <linearGradient id="field-light">
            <stop stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".26" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="field-light loop" d="M120 44h420L420 240H-120z" fill="url(#field-light)" />
      </svg>
    </div>
  );
};

export const FinalCta = () => (
  <section className="relative overflow-hidden bg-gradient-to-b from-neel-900 via-neel-700 to-neel-500 text-white" aria-labelledby="cta-heading">
    <Reveal className="mx-auto max-w-3xl px-5 pb-16 pt-20 text-center sm:px-8 sm:pb-20 sm:pt-28">
      <h2 id="cta-heading" className="text-[clamp(40px,6vw,76px)] font-bold leading-[0.98] tracking-[-0.03em]">
        Put your village's work on record
      </h2>
      <p className="mx-auto mt-5 max-w-lg text-lg text-neel-100">Create an account, confirm your email, and report the first thing that needs fixing.</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Button as={Link} to="/register" variant="accent" size="lg" className="shine group">Get started <LuArrowRight className="transition-transform duration-hover ease-enter group-hover:translate-x-1" /></Button>
        <Button as={Link} to="/login" variant="outline-light" size="lg">Log in</Button>
      </div>
    </Reveal>
    <Fields />
  </section>
);

const FooterColumn = ({ title, children }) => (
  <div>
    <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
    <ul className="mt-3 space-y-1">{children}</ul>
  </div>
);

const linkClass = 'inline-block rounded-sm py-1 text-neel-200 underline decoration-transparent underline-offset-4 transition-colors duration-hover hover:text-white hover:decoration-sarson-400 active:text-sarson-300';

export const Footer = () => (
  <footer className="bg-neel-950 text-neel-200">
    <div className="mx-auto max-w-[1240px] px-5 pb-8 pt-16 sm:px-8">
      <div className="grid grid-cols-2 gap-x-10 gap-y-12 lg:grid-cols-[1.7fr_1fr_1fr_1fr]">
        <div className="col-span-2 lg:col-span-1">
          <Brand light />
          <p className="mt-4 max-w-xs">Village management software for residents, workers and the panchayat.</p>
        </div>
        <FooterColumn title="Explore">
          {NAV_LINKS.map(({ href, label }) => <li key={href}><a href={href} className={linkClass}>{label}</a></li>)}
        </FooterColumn>
        <FooterColumn title="Features">
          {['Complaints', 'Projects', 'Funds', 'Schemes', 'Events'].map((label) => <li key={label}><a href="#features" className={linkClass}>{label}</a></li>)}
        </FooterColumn>
        <FooterColumn title="Contact">
          {CONTACTS.map(({ label, href }) => <li key={label}><a href={href} {...externalProps(href)} className={linkClass}>{label}</a></li>)}
          <li><Link to="/login" className={linkClass}>Log in</Link></li>
          <li><Link to="/register" className={linkClass}>Create account</Link></li>
        </FooterColumn>
      </div>
      <p className="mt-14 border-t border-white/10 pt-6 text-sm">© {new Date().getFullYear()} GramSathi. Built by Ayush Ranjan.</p>
    </div>
  </footer>
);
