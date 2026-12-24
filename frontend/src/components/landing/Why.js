import React, { useRef } from 'react';
import { DUR, DrawnCheck, Reveal, Stagger, StaggerItem, enter, useSeen } from '../../motion';

const ROLES = [
  { name: 'Villagers', can: ['Report problems and follow their status', 'Look up welfare schemes', 'See events and get notified'] },
  { name: 'Workers', can: ['See complaints from the whole village', 'Start work and update the status', 'Write how each one was fixed'] },
  { name: 'Admins', can: ['Do everything a worker can', 'Manage projects, budgets and funds', 'Post events and welfare schemes'] },
];

const REASONS = [
  ['Simple', 'Plain pages and plain words. If you can fill a form on your phone, you can use it.'],
  ['Accountable', 'Money received, money spent and work completed are totalled on the admin dashboard.'],
  ['Organised', 'Search and filter complaints, events and schemes, or export fund entries to a spreadsheet.'],
  ['Protected', 'Accounts are confirmed by email code, and only admins can change projects, funds, events and schemes.'],
];

const Roles = () => {
  const box = useRef(null);
  const seen = useSeen(box, 0.3);
  return (
    <Stagger play={seen} gap={0.12} className="mt-16">
      <div ref={box} className="grid overflow-hidden rounded-[20px] bg-white shadow-lift ring-1 ring-ink-900/5 md:grid-cols-3">
        {ROLES.map(({ name, can }, column) => (
          <div key={name} className="border-b border-ink-100 p-7 last:border-0 sm:p-8 md:border-b-0 md:border-r">
            <StaggerItem variants={{ hidden: { opacity: 0, y: 36 }, show: { opacity: 1, y: 0, transition: enter(DUR.reveal) } }}>
              <h3 className="text-2xl font-bold">{name}</h3>
              <ul className="mt-4 space-y-3">
                {can.map((item, row) => (
                  <li key={item} className="flex gap-3 text-ink-700">
                    <DrawnCheck className="mt-1 text-lg text-dhaan-500" play={seen} delay={0.35 + column * 0.12 + row * 0.1} />{item}
                  </li>
                ))}
              </ul>
            </StaggerItem>
          </div>
        ))}
      </div>
    </Stagger>
  );
};

const Why = () => (
  <section className="bg-sarson-50 py-20 sm:py-28" aria-labelledby="why-heading">
    <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]">
        <Reveal>
          <h2 id="why-heading" className="text-[clamp(34px,4.4vw,56px)] font-bold leading-[1.03] tracking-[-0.025em]">
            Made for the whole village, not just the office
          </h2>
          <p className="mt-5 max-w-md text-lg text-ink-600">People see the pages that match their role, so nobody has to hunt through screens meant for someone else.</p>
        </Reveal>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {REASONS.map(([title, text], index) => (
            <Reveal key={title} delay={index * 0.07}>
              <dt className="font-display text-2xl font-semibold">{title}</dt>
              <dd className="mt-1.5 text-ink-600">{text}</dd>
            </Reveal>
          ))}
        </dl>
      </div>

      <Roles />
    </div>
  </section>
);

export default Why;
