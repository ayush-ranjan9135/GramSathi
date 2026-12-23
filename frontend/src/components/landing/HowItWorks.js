import React from 'react';
import Reveal from './Reveal';

const STEPS = [
  { title: 'Create an account', text: 'Enter your details and confirm the 6-digit code sent to your email.' },
  { title: 'Report the problem', text: 'Say what is wrong and where. Pick a category, set a priority and add a photo if it helps.' },
  { title: 'Work begins', text: 'An admin is notified. A worker or admin starts the work and the status changes to In Progress.' },
  { title: 'It gets resolved', text: 'They write how it was fixed, and you read that note on your complaint.' },
];

const HowItWorks = () => (
  <section id="how-it-works" className="bg-white py-20 sm:py-28" aria-labelledby="how-heading">
    <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
      <Reveal>
        <h2 id="how-heading" className="max-w-2xl text-[clamp(34px,4.4vw,56px)] font-bold leading-[1.03] tracking-[-0.025em]">
          From broken to fixed in four steps
        </h2>
      </Reveal>

      <div className="relative mt-14">
        {/* The village road that links the steps */}
        <div className="absolute bottom-6 left-0 top-0 w-12 rounded-full bg-ink-100 lg:bottom-auto lg:right-0 lg:h-12 lg:w-auto" aria-hidden="true">
          <div className="absolute inset-y-6 left-1/2 -translate-x-1/2 border-l-[3px] border-dashed border-ink-300 lg:inset-x-6 lg:inset-y-auto lg:left-6 lg:top-1/2 lg:-translate-y-1/2 lg:translate-x-0 lg:border-l-0 lg:border-t-[3px]" />
        </div>
        <ol className="relative grid gap-10 lg:grid-cols-4 lg:gap-8">
          {STEPS.map(({ title, text }, index) => (
            <Reveal as="li" key={title} delay={index * 110} className="flex gap-6 lg:block">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display text-2xl font-bold ring-8 ring-white ${index === 3 ? 'bg-dhaan-500 text-white' : 'bg-sarson-400 text-ink-900'}`}>
                {index + 1}
              </span>
              <div className="lg:mt-6 lg:pr-4">
                <h3 className="text-2xl font-semibold leading-tight">{title}</h3>
                <p className="mt-2 text-ink-600">{text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </div>
  </section>
);

export default HowItWorks;
