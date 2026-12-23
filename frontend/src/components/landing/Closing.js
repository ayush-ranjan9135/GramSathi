import React from 'react';
import { Link } from 'react-router-dom';
import { LuArrowRight } from 'react-icons/lu';
import Brand from '../Brand';
import { CONTACTS, externalProps } from './About';
import { NAV_LINKS } from './LandingNav';
import Reveal from './Reveal';

/** Ploughed fields running to the horizon. */
const Fields = () => {
  const colors = ['#F5BC1E', '#2F8C52', '#DFA10B', '#4BA76B', '#F5BC1E', '#217141'];
  const count = 30;
  const edge = (i) => -1900 + (i * 5240) / count;
  const top = (i) => 420 + (i * 600) / count;
  return (
    <svg viewBox="0 0 1440 230" preserveAspectRatio="xMidYMin slice" className="block h-[150px] w-full sm:h-[230px]" aria-hidden="true">
      <path d="M0 34C220 8 420 20 640 26s520-22 800 4v200H0z" fill="#1B5A35" />
      <g>
        <rect y="44" width="1440" height="190" fill="#2F8C52" />
        {Array.from({ length: count }, (_, i) => (
          <path key={i} fill={colors[Math.floor(i / 2.5) % colors.length]} d={`M${top(i) * 3 - 1440} 44L${top(i + 1) * 3 - 1440} 44L${edge(i + 1)} 232L${edge(i)} 232z`} />
        ))}
        {Array.from({ length: count * 2 }, (_, i) => (
          <path key={i} stroke="#0E1734" strokeOpacity=".13" strokeWidth="3" d={`M${top(i / 2) * 3 - 1440} 44L${edge(i / 2)} 232`} />
        ))}
      </g>
    </svg>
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
        <Link to="/register" className="btn btn-accent btn-lg group">Get started <LuArrowRight className="transition-transform group-hover:translate-x-1" /></Link>
        <Link to="/login" className="btn btn-lg border border-white/40 text-white hover:bg-white/10">Log in</Link>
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

const linkClass = 'inline-block py-1 text-neel-200 transition-colors hover:text-white';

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
