import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LuArrowRight, LuCalendarDays, LuDroplets, LuHardHat, LuRotateCcw } from 'react-icons/lu';
import VillageScene, { scenePosition } from '../VillageScene';
import { Progress, StatusBadge } from '../ui';

const STAGES = ['Pending', 'In Progress', 'Resolved'];

/** Walks one complaint through its real statuses once, then rests on Resolved. */
const useComplaintStory = () => {
  const [stage, setStage] = useState(0);
  const timers = useRef([]);
  const play = useCallback(() => {
    timers.current.forEach(clearTimeout);
    setStage(0);
    timers.current = [setTimeout(() => setStage(1), 2600), setTimeout(() => setStage(2), 5400)];
  }, []);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setStage(2);
    else play();
    return () => timers.current.forEach(clearTimeout);
  }, [play]);
  return [stage, play];
};

/** A record pinned to a place in the village; `below` hangs the card under its point. */
const Pin = ({ at, delay, stem = 26, dot = 'bg-neel-600', below = false, className = '', children }) => (
  <div
    className={`absolute z-10 flex items-center ${below ? '-translate-x-1/2 animate-fade-in flex-col-reverse' : 'animate-pin-drop flex-col'} ${className}`}
    style={{ ...scenePosition(...at), animationDelay: `${delay}ms` }}
  >
    <div className="w-full rounded-xl bg-white p-3 shadow-float ring-1 ring-ink-900/5 sm:p-3.5">{children}</div>
    <div className={`w-0.5 ${dot}`} style={{ height: stem }} />
    <div className={`h-2.5 w-2.5 rounded-full ring-2 ring-white ${below ? '-mb-1' : '-mt-1'} ${dot}`} />
  </div>
);

const Hero = () => {
  const [stage, replay] = useComplaintStory();
  const status = STAGES[stage];
  const resolved = stage === 2;

  return (
    <section id="home" className="relative overflow-hidden bg-gradient-to-b from-neel-100 via-neel-50 to-white pt-[72px]">
      <div className="mx-auto grid max-w-[1360px] items-center gap-x-2 px-5 pb-16 pt-12 sm:px-8 lg:min-h-[min(820px,calc(100vh-72px))] lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1fr)] lg:pb-14 lg:pt-6">
        <div className="relative z-10 max-w-[600px] animate-rise-in xl:ml-[60px]">
          <h1 className="text-[clamp(42px,4.5vw,66px)] font-bold leading-[1] tracking-[-0.03em]">
            Your panchayat's work, in one place.
          </h1>
          <p className="mt-6 max-w-[33rem] text-lg leading-relaxed text-ink-600 sm:text-xl sm:leading-relaxed">
            Residents report a broken handpump and follow it until it's fixed. The panchayat runs complaints, projects,
            funds and events from the same record.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="btn btn-primary btn-lg group">
              Get started <LuArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
            <a href="#features" className="btn btn-secondary btn-lg">Explore features</a>
          </div>
          <p className="mt-6 text-[15px] text-ink-500">Works in any phone browser, with nothing to install.</p>
        </div>

        <div className="relative mt-20 sm:mt-16 lg:-mr-16 lg:mt-0 xl:-mr-10">
          <VillageScene flowing={resolved} className="h-auto w-full" />

          <Pin at={[8.05, 3.95, 1.25]} delay={450} dot={resolved ? 'bg-dhaan-500' : 'bg-neel-600'} className="w-[190px] sm:w-[236px]">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-ink-500">
              <LuDroplets className="text-base text-neel-500" aria-hidden="true" />Water
              <button type="button" onClick={replay} className="-m-2 ml-auto rounded-md p-2 hover:text-ink-900" aria-label="Replay the complaint's progress">
                <LuRotateCcw />
              </button>
            </div>
            <p className="mb-2 mt-1 text-sm font-bold leading-snug sm:text-[15px]">Handpump near the school</p>
            <span key={status} className="inline-block animate-fade-in"><StatusBadge status={status} /></span>
          </Pin>

          <Pin at={[1.4, 7.65, 1.75]} delay={650} stem={34} className="hidden w-[204px] sm:flex">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-ink-500"><LuCalendarDays className="text-base text-neel-500" aria-hidden="true" />New event</p>
            <p className="mt-1 text-[15px] font-bold leading-snug">Gram Sabha</p>
            <p className="text-[13px] text-ink-500">11:00 am, Panchayat Bhavan</p>
          </Pin>

          <Pin at={[11.2, 5.9]} delay={850} stem={54} dot="bg-sarson-500" below className="hidden w-[210px] sm:flex">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-ink-500"><LuHardHat className="text-base text-neel-500" aria-hidden="true" />Project</p>
            <p className="mt-1 text-[15px] font-bold leading-snug">Village road paving</p>
            <div className="mt-2 flex items-center gap-3">
              <Progress value={72} label="Example project progress" className="flex-1" />
              <span className="text-[13px] font-bold">72%</span>
            </div>
          </Pin>
        </div>
      </div>
    </section>
  );
};

export default Hero;
