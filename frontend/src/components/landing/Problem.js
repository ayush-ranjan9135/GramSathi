import React, { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { LuCalendarDays, LuHardHat, LuMegaphone, LuScrollText } from 'react-icons/lu';
import { DUR, Reveal, Stagger, StaggerItem, enter, useMedia, useSeen } from '../../motion';

const PAIRS = [
  {
    before: 'Told someone at the office about the handpump. No reply.',
    icon: LuMegaphone, title: 'Every complaint has a status',
    after: 'It is saved with its category, priority and place, and stays pending, in progress or resolved for the resident to see.',
  },
  {
    before: 'School road: how much was spent? Ask the old secretary.',
    icon: LuHardHat, title: 'Every project shows its money',
    after: 'Budget, amount spent, dates, contractor and work done sit together on one card.',
  },
  {
    before: 'Pension form: which papers? Go back home, come again.',
    icon: LuScrollText, title: 'Every scheme lists its papers',
    after: 'Who can apply, which documents to bring, what you get, and the link to apply.',
  },
  {
    before: 'Gram Sabha was yesterday?!',
    icon: LuCalendarDays, title: 'Every event sends a notification',
    after: 'Date, time and place are posted once and everyone is notified in the app.',
  },
];

/** The handwriting comes first, then GramSathi slides over the page it replaces and makes its four points. */
const Comparison = () => {
  const register = useRef(null);
  const card = useRef(null);
  const reduced = useReducedMotion();
  const wide = useMedia('(min-width: 1024px)');
  const writing = useSeen(register, 0.35);
  const cardSeen = useSeen(card, 0.15);
  // Side by side they share one cue; stacked on a phone the card waits for its own turn
  const cardIn = wide ? writing : cardSeen;
  const wait = wide && !reduced ? 1.15 : 0;

  return (
    <div className="mt-14 grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-0">
      <Reveal className="grid lg:mb-12 lg:mr-[-28px]">
        <div ref={register} className={`register-page relative -rotate-[1.5deg] rounded-md border border-ink-200 pb-9 pl-[68px] pr-6 pt-[34px] shadow-lift lg:pr-16 ${writing ? 'ink-written' : ''}`}>
          <h3 className="font-hand text-[22px] leading-[36px] text-neel-800">The old register</h3>
          <ul className="font-hand text-[19px] leading-[36px] text-neel-700">
            {PAIRS.map(({ before }, index) => (
              <li key={before} className="mt-[36px]" style={{ '--at': `${150 + index * 240}ms` }}>
                <span className="ink absolute left-5 text-laal-600" style={{ '--ink': '#B23322' }} aria-hidden="true">{index + 1}</span>
                <span className="ink" style={{ '--ink': '#243B87' }}>{before}</span>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      <motion.div
        ref={card}
        data-reveal=""
        className="relative rounded-2xl bg-white p-2 shadow-float ring-1 ring-ink-900/5 lg:mt-12"
        initial={{ opacity: 0, x: wide ? 90 : 0, y: wide ? 0 : 26 }}
        animate={cardIn ? { opacity: 1, x: 0, y: 0 } : undefined}
        transition={enter(0.7, wait)}
      >
        <h3 className="px-5 pb-2 pt-5 font-display text-2xl font-semibold sm:px-7">In GramSathi</h3>
        <Stagger as="ul" play={cardIn} gap={0.12} delay={wait + 0.25} className="divide-y divide-ink-100">
          {PAIRS.map(({ icon: Icon, title, after }) => (
            <StaggerItem as="li" key={title} className="flex gap-4 px-5 py-5 sm:gap-5 sm:px-7" variants={{ hidden: { opacity: 0, x: 18 }, show: { opacity: 1, x: 0, transition: enter(DUR.reveal) } }}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neel-50 text-xl text-neel-600"><Icon aria-hidden="true" /></span>
              <div>
                <h4 className="font-display text-xl font-semibold leading-snug">{title}</h4>
                <p className="mt-1 text-ink-600">{after}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </motion.div>
    </div>
  );
};

const Problem = () => (
  <section className="bg-white py-20 sm:py-28" aria-labelledby="problem-heading">
    <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
      <Reveal className="max-w-2xl">
        <h2 id="problem-heading" className="text-[clamp(34px,4.4vw,56px)] font-bold leading-[1.03] tracking-[-0.025em]">
          Village work gets lost between pages
        </h2>
        <p className="mt-5 text-lg text-ink-600">
          When it lives in registers, phone calls and memory, nobody can say what was asked for, what was spent, or what happened next.
        </p>
      </Reveal>

      <Comparison />
    </div>
  </section>
);

export default Problem;
