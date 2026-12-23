import React from 'react';
import { LuExternalLink, LuGithub, LuLinkedin, LuMail } from 'react-icons/lu';
import Reveal from './Reveal';

export const CONTACTS = [
  { icon: LuMail, label: 'Email', text: 'ayushranjan9531@gmail.com', href: 'mailto:ayushranjan9531@gmail.com' },
  { icon: LuLinkedin, label: 'LinkedIn', text: 'Ayush Ranjan', href: 'https://www.linkedin.com/in/ayush-ranjan-9135d3/' },
  { icon: LuGithub, label: 'GitHub', text: 'ayush-ranjan9135', href: 'https://github.com/ayush-ranjan9135' },
];

export const externalProps = (href) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

const About = () => (
  <div className="bg-white py-20 sm:py-28">
    <div className="mx-auto grid max-w-[1240px] gap-x-16 gap-y-16 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
      <section id="about" aria-labelledby="about-heading">
        <Reveal>
          <p lang="hi" className="font-display text-[clamp(52px,8vw,104px)] font-bold leading-[1.15] text-neel-600">ग्रामसाथी</p>
          <h2 id="about-heading" className="mt-2 text-3xl font-bold tracking-[-0.015em] sm:text-4xl">Gram is village. Sathi is companion.</h2>
          <p className="mt-5 max-w-[58ch] text-lg text-ink-600">
            GramSathi began with a gap between residents and their local administration: complaints went unanswered, funds
            were hard to follow, and there was no way to check what was happening on the ground.
          </p>
          <p className="mt-4 max-w-[58ch] text-lg text-ink-600">
            It is designed and built by Ayush Ranjan, a full-stack developer, to give gram panchayats a clear, shared record of their work.
          </p>
        </Reveal>
      </section>

      <section id="contact" aria-labelledby="contact-heading" className="lg:pt-10">
        <Reveal delay={100}>
          <h2 id="contact-heading" className="text-3xl font-bold tracking-[-0.015em] sm:text-4xl">Get in touch</h2>
          <p className="mt-3 text-lg text-ink-600">Questions, ideas, or a panchayat that wants to try it? Write to Ayush.</p>
          <ul className="mt-6 divide-y divide-ink-200 border-y border-ink-200">
            {CONTACTS.map(({ icon: Icon, label, text, href }) => (
              <li key={label}>
                <a href={href} {...externalProps(href)} className="group flex items-center gap-4 py-4 transition-colors hover:text-neel-600">
                  <Icon className="shrink-0 text-2xl text-neel-600" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-ink-500">{label}</span>
                    <span className="block break-words font-semibold">{text}</span>
                  </span>
                  {href.startsWith('http') && <LuExternalLink className="shrink-0 text-ink-400 transition-colors group-hover:text-neel-600" aria-hidden="true" />}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </div>
  </div>
);

export default About;
