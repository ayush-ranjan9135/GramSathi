import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { Reveal } from '../../motion';

const STEPS = [
  { title: 'Create an account', text: 'Enter your details and confirm the 6-digit code sent to your email.' },
  { title: 'Report the problem', text: 'Say what is wrong and where. Pick a category, set a priority and add a photo if it helps.' },
  { title: 'Work begins', text: 'An admin is notified. A worker or admin starts the work and the status changes to In Progress.' },
  { title: 'It gets resolved', text: 'They write how it was fixed, and you read that note on your complaint.' },
];

/** The road fills as you scroll and each number lights when the line reaches it. Lit numbers stay lit. */
const Steps = () => {
  const list = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 82%', 'end 64%'] });
  // The furthest point reached, so the line never retreats behind numbers that are already lit
  const furthest = useRef(0);
  const reach = useTransform(scrollYProgress, (value) => { furthest.current = Math.max(furthest.current, value); return furthest.current; });
  const progress = useSpring(reach, { stiffness: 140, damping: 30 });
  const [reached, setReached] = useState(-1);
  useMotionValueEvent(progress, 'change', (value) => {
    const step = value < 0.03 ? -1 : Math.floor(Math.min(1, value + 0.01) * (STEPS.length - 1));
    setReached((current) => Math.max(current, step));
  });
  const covered = useTransform(progress, (value) => `${(1 - Math.min(1, Math.max(0, value))) * 100}%`);
  // The window slides one way and the line slides back, so the colours stay put and only transforms change
  const back = useTransform(covered, (value) => `-${value}`);

  return (
    <div className="relative mt-14">
      {/* The village road that links the steps */}
      <div className="absolute bottom-6 left-0 top-0 w-12 rounded-full bg-ink-100 lg:bottom-auto lg:right-0 lg:h-12 lg:w-auto" aria-hidden="true">
        <div className="absolute inset-y-6 left-1/2 -translate-x-1/2 border-l-[3px] border-dashed border-ink-300 lg:inset-x-6 lg:inset-y-auto lg:left-6 lg:top-1/2 lg:-translate-y-1/2 lg:translate-x-0 lg:border-l-0 lg:border-t-[3px]" />
      </div>
      {/* Pending yellow, in-progress blue, resolved green. Ends at the last number. */}
      <motion.div style={reduced ? undefined : { y: back }} className="absolute bottom-24 left-[21px] top-6 w-1.5 overflow-hidden rounded-full lg:hidden" aria-hidden="true">
        <motion.div style={reduced ? undefined : { y: covered }} className="h-full bg-gradient-to-b from-sarson-400 via-neel-500 to-dhaan-500" />
      </motion.div>
      <motion.div style={reduced ? undefined : { x: back }} className="absolute left-6 right-[calc(25%-48px)] top-[21px] hidden h-1.5 overflow-hidden rounded-full lg:block" aria-hidden="true">
        <motion.div style={reduced ? undefined : { x: covered }} className="h-full bg-gradient-to-r from-sarson-400 via-neel-500 to-dhaan-500" />
      </motion.div>
      <ol ref={list} className="relative grid gap-10 lg:grid-cols-4 lg:gap-8">
        {STEPS.map(({ title, text }, index) => {
          const lit = reduced || reached >= index;
          return (
            <Reveal as="li" key={title} delay={index * 0.08} className="flex gap-6 lg:block">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display text-2xl font-bold ring-8 ring-white transition duration-300 ease-enter ${
                !lit ? 'scale-90 bg-ink-200 text-ink-500' : index === 3 ? 'bg-dhaan-500 text-white' : 'bg-sarson-400 text-ink-900'
              }`}
              >
                {index + 1}
              </span>
              <div className="lg:mt-6 lg:pr-4">
                <h3 className="text-2xl font-semibold leading-tight">{title}</h3>
                <p className="mt-2 text-ink-600">{text}</p>
              </div>
            </Reveal>
          );
        })}
      </ol>
    </div>
  );
};

const HowItWorks = () => (
  <section id="how-it-works" className="bg-white py-20 sm:py-28" aria-labelledby="how-heading">
    <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
      <Reveal>
        <h2 id="how-heading" className="max-w-2xl text-[clamp(34px,4.4vw,56px)] font-bold leading-[1.03] tracking-[-0.025em]">
          From broken to fixed in four steps
        </h2>
      </Reveal>

      <Steps />
    </div>
  </section>
);

export default HowItWorks;
