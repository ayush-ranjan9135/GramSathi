import React, { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { LuBell, LuDroplets, LuMegaphone } from 'react-icons/lu';
import { BarList, Progress, StatusBadge } from '../ui';
import { rupees } from '../../utils/format';
import { CountUp, DUR, DrawnCheck, EASE, Reveal, SPRING, STAGES, StatusTrack, enter, useCue, useStatusStory } from '../../motion';

/** Each tile plays its own small story once, when enough of it is on screen. `visual` receives that cue. */
const Tile = ({ title, children, visual, className = '', textClass = 'text-ink-600', delay }) => {
  const stage = useRef(null);
  const play = useCue(stage, 0.45);
  return (
    <Reveal delay={delay} className={`flex flex-col overflow-hidden rounded-[20px] ${className}`}>
      <div className="p-6 pb-0 sm:p-8 sm:pb-0">
        <h3 className="text-[28px] font-bold leading-tight tracking-[-0.015em]">{title}</h3>
        <p className={`mt-2 max-w-[46ch] ${textClass}`}>{children}</p>
      </div>
      <div ref={stage} className="flex flex-1 flex-col justify-end p-6 sm:p-8" aria-hidden="true">{visual(play)}</div>
    </Reveal>
  );
};

/** Delays that disappear when the visitor prefers less motion. */
const useDelay = () => {
  const reduced = useReducedMotion();
  return (seconds) => (reduced ? 0 : seconds);
};

const Panel = ({ className = '', children }) => (
  <div className={`rounded-xl bg-white p-4 text-ink-900 shadow-lift ring-1 ring-ink-900/5 sm:p-5 ${className}`}>{children}</div>
);

/** The pile fans out, then the front complaint walks from Pending to Resolved. */
const ComplaintVisual = ({ play }) => {
  const [stage] = useStatusStory(play, 1000, 2300);
  const fan = (from, tilt) => ({
    initial: { y: from, rotate: tilt, scale: 0.95 },
    animate: play ? { y: 0, rotate: 0, scale: 1 } : undefined,
    transition: { ...SPRING, stiffness: 150, damping: 19 },
  });
  return (
    <div className="flex flex-1 flex-col justify-end gap-3 sm:gap-4">
      {[
        ['Streetlight out at the temple', 'Electricity, low priority, Ward 1', 'Pending', 'w-[88%]', 150, -2],
        ['Potholes near the health centre', 'Road, medium priority, Ward 2', 'In Progress', 'w-[94%]', 76, 1.5],
      ].map(([title, meta, status, width, from, tilt]) => (
        <motion.div key={title} {...fan(from, tilt)} className={`ml-auto ${width}`}>
          <Panel className="flex items-center justify-between gap-3 !bg-neel-50">
            <div>
              <p className="font-semibold leading-snug">{title}</p>
              <p className="mt-0.5 text-sm text-ink-500">{meta}</p>
            </div>
            <StatusBadge status={status} />
          </Panel>
        </motion.div>
      ))}
      <Panel className="relative sm:!p-7">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neel-50 text-xl text-neel-600"><LuDroplets /></span>
          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-xl font-semibold leading-snug">Handpump near the school</span><StatusBadge status={STAGES[stage]} />
            </div>
            <p className="mt-0.5 text-sm text-ink-500">Water, high priority, Ward 3</p>
          </div>
        </div>
        <StatusTrack stage={play ? stage : -1} className="mt-5" />
        <motion.div
          className="mt-4 rounded-lg bg-dhaan-50 px-4 py-3 text-sm"
          initial={{ opacity: 0, y: 10 }}
          animate={stage === 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={enter()}
        >
          <p className="font-bold text-dhaan-700">How it was resolved</p>
          <p className="text-ink-700">New washer fitted and pump tested on Tuesday.</p>
        </motion.div>
      </Panel>
    </div>
  );
};

const ProjectVisual = ({ play }) => (
  <div className="space-y-4">
    {[['School road paving', 72, 'bg-neel-600'], ['Community hall repair', 100, 'bg-dhaan-500']].map(([name, value, tone], index) => (
      <div key={name}>
        <div className="mb-2 flex justify-between text-[15px] font-semibold">
          <span>{name}</span><CountUp value={value} format={(number) => `${number}%`} start={play} delay={index * 0.15} />
        </div>
        <Progress value={value} tone={tone} start={play} delay={index * 0.15} />
      </div>
    ))}
  </div>
);

const FundVisual = ({ play }) => (
  <Panel>
    <BarList
      format={rupees}
      start={play}
      data={[{ label: 'Infrastructure', value: 2000000 }, { label: 'Sanitation', value: 420000 }, { label: 'Education', value: 310000 }]}
    />
  </Panel>
);

const SchemeVisual = ({ play }) => {
  const wait = useDelay();
  return (
    <ul className="space-y-2.5 font-semibold">
      {['Aadhaar card', 'Age proof', 'Bank passbook'].map((item, index) => (
        <li key={item} className="flex items-center gap-3">
          <span className="relative flex h-6 w-6 items-center justify-center overflow-hidden rounded-md bg-ink-100 text-sm text-white">
            <motion.span className="absolute inset-0 rounded-md bg-dhaan-500" initial={{ scale: 0 }} animate={play ? { scale: 1 } : undefined} transition={enter(DUR.hover, wait(0.2 + index * 0.28))} />
            <DrawnCheck className="relative" strokeWidth={3} play={play} delay={wait(0.3 + index * 0.28)} />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
};

const EventVisual = ({ play }) => {
  const wait = useDelay();
  return (
    <div className="flex gap-3 [perspective:700px]">
      {[['28', 'Gram Sabha'], ['1', 'Eye camp'], ['6', 'Polio drive']].map(([day, name], index) => (
        <motion.div
          key={name}
          className="min-w-0 flex-1 origin-top overflow-hidden rounded-xl bg-white text-center shadow-card"
          initial={{ rotateX: -92, opacity: 0 }}
          animate={play ? { rotateX: 0, opacity: 1 } : undefined}
          transition={{ ...SPRING, stiffness: 200, damping: 17, delay: wait(index * 0.13), opacity: { duration: DUR.press, delay: wait(index * 0.13) } }}
        >
          <div className="bg-dhaan-600 py-1.5 text-[13px] font-bold leading-none text-white">{index ? 'Jan' : 'Dec'}</div>
          <div className="pt-2.5 font-display text-4xl font-bold leading-none">{day}</div>
          <div className="px-1 pb-3 pt-1 text-[13px] font-semibold leading-tight text-ink-600">{name}</div>
        </motion.div>
      ))}
    </div>
  );
};

const NotificationVisual = ({ play }) => {
  const wait = useDelay();
  const reduced = useReducedMotion();
  return (
    <div className="space-y-2.5">
      {[[LuBell, 'New event', 'Free eye check-up camp'], [LuMegaphone, 'New complaint', 'Drain overflowing on Main Road']].map(([Icon, title, text], index) => (
        <motion.div
          key={title}
          className="flex items-center gap-3 rounded-xl bg-neel-50 px-3.5 py-3"
          initial={{ opacity: 0, x: 44 }}
          animate={play ? { opacity: 1, x: 0 } : undefined}
          transition={enter(DUR.reveal, wait(index * 0.18))}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neel-600 text-white">
            <motion.span
              className="origin-top"
              animate={play && !reduced && index === 0 ? { rotate: [0, 18, -15, 11, -7, 0] } : undefined}
              transition={{ duration: 0.9, delay: 0.6, ease: EASE.sweep }}
            >
              <Icon />
            </motion.span>
          </span>
          <div className="min-w-0 text-sm leading-snug"><p className="font-bold">{title}</p><p className="truncate text-ink-600">{text}</p></div>
        </motion.div>
      ))}
    </div>
  );
};

const Features = () => (
  <section id="features" className="bg-ink-50 py-20 sm:py-28" aria-labelledby="features-heading">
    <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
      <Reveal className="mb-12 max-w-2xl">
        <h2 id="features-heading" className="text-[clamp(34px,4.4vw,56px)] font-bold leading-[1.03] tracking-[-0.025em]">
          Six jobs the panchayat does every week
        </h2>
        <p className="mt-5 text-lg text-ink-600">Each has its own page, and they all share the same records.</p>
      </Reveal>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-12">
        <Tile
          title="Complaints"
          className="bg-neel-700 text-white md:col-span-2 lg:col-span-7 lg:row-span-2"
          textClass="text-neel-100 text-lg"
          visual={(play) => <ComplaintVisual play={play} />}
        >
          Residents report problems with water, roads, electricity or sanitation, and can add a photo. Workers and admins update
          the status and write down how it was fixed.
        </Tile>

        <Tile
          title="Projects"
          className="border border-ink-200 bg-white lg:col-span-5"
          delay={0.08}
          visual={(play) => <ProjectVisual play={play} />}
        >
          Track each work's budget, spending, contractor, dates and progress.
        </Tile>

        <Tile
          title="Funds"
          className="bg-sarson-100 lg:col-span-5"
          textClass="text-ink-700"
          delay={0.12}
          visual={(play) => <FundVisual play={play} />}
        >
          Record every grant and donation, then see received, spent and balance.
        </Tile>

        <Tile
          title="Schemes"
          className="border border-ink-200 bg-white lg:col-span-4"
          visual={(play) => <SchemeVisual play={play} />}
        >
          Eligibility, documents and benefits for each welfare scheme.
        </Tile>

        <Tile
          title="Events"
          className="bg-dhaan-100 lg:col-span-4"
          textClass="text-ink-700"
          delay={0.08}
          visual={(play) => <EventVisual play={play} />}
        >
          Gram Sabha meetings, health camps, vaccination drives and festivals.
        </Tile>

        <Tile
          title="Notifications"
          className="border border-ink-200 bg-white md:col-span-2 lg:col-span-4"
          delay={0.16}
          visual={(play) => <NotificationVisual play={play} />}
        >
          Everyone hears about new events. Admins hear about new complaints.
        </Tile>
      </div>
    </div>
  </section>
);

export default Features;
