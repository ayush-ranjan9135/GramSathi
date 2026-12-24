import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { LuArrowRight, LuCalendarDays, LuDroplets, LuHardHat, LuRotateCcw } from 'react-icons/lu';
import VillageScene, { scenePosition } from '../VillageScene';
import { Button, Progress, StatusBadge } from '../ui';
import { DUR, SPRING, STAGES, enter, useMedia, usePauseOffscreen, useStatusStory } from '../../motion';

const HEADLINE = "Your panchayat's work, in one place.";

/** Measures where the words wrapped, so whole lines rise together at any width. */
const Headline = () => {
  const words = useRef([]);
  const [lines, setLines] = useState([]);
  useLayoutEffect(() => {
    let line = -1;
    let top = null;
    setLines(words.current.map((node) => {
      if (node.offsetTop !== top) { top = node.offsetTop; line += 1; }
      return line;
    }));
  }, []);
  return (
    <h1 className="text-[clamp(42px,4.5vw,66px)] font-bold leading-[1] tracking-[-0.03em]">
      {HEADLINE.split(' ').map((word, index) => (
        <React.Fragment key={word}>
          <span ref={(node) => { words.current[index] = node; }} className="rise-word" style={{ '--line': lines[index] || 0 }}><span>{word}</span></span>{' '}
        </React.Fragment>
      ))}
    </h1>
  );
};

/** Mouse position over the hero from -1 to 1, softened. Stays at zero on touch screens and with reduced motion. */
const usePointerDrift = () => {
  const reduced = useReducedMotion();
  const enabled = useMedia('(min-width: 1024px) and (hover: hover)') && !reduced;
  const settings = { stiffness: 60, damping: 18, mass: 0.8 };
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, settings);
  const y = useSpring(rawY, settings);
  useEffect(() => { if (!enabled) { rawX.set(0); rawY.set(0); } }, [enabled, rawX, rawY]);
  const onPointerMove = enabled ? (e) => {
    rawX.set((e.clientX / window.innerWidth) * 2 - 1);
    rawY.set((e.clientY / window.innerHeight) * 2 - 1);
  } : undefined;
  return { x, y, onPointerMove };
};

/** Moves its children by `depth` pixels as the mouse crosses the hero. */
const Layer = ({ drift, depth, className, style, children }) => {
  const x = useTransform(drift.x, (value) => value * depth);
  const y = useTransform(drift.y, (value) => value * depth * 0.6);
  return <motion.div className={className} style={{ ...style, x, y }}>{children}</motion.div>;
};

/** A record pinned to a place in the village; `below` hangs the card under its point. */
const Pin = ({ at, delay, drift, depth, stem = 26, dot = 'bg-neel-600', below = false, className = '', children }) => {
  const reduced = useReducedMotion();
  return (
    <Layer drift={drift} depth={depth} className={`absolute z-10 ${className}`} style={scenePosition(...at)}>
      <div className={`-translate-x-1/2 ${below ? '' : '-translate-y-full'}`}>
        <motion.div
          initial={{ opacity: 0, y: below ? 18 : -26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduced ? { duration: DUR.page } : { ...SPRING, delay, opacity: { duration: DUR.hover, delay } }}
        >
          <div className={`float loop flex items-center ${below ? 'flex-col-reverse' : 'flex-col'}`} style={{ animationDelay: `${delay * -1500}ms` }}>
            <div className="w-full rounded-xl bg-white p-3 shadow-float ring-1 ring-ink-900/5 sm:p-3.5">{children}</div>
            <div className={`w-0.5 transition-colors duration-300 ${dot}`} style={{ height: stem }} />
            <div className={`h-2.5 w-2.5 rounded-full ring-2 ring-white transition-colors duration-300 ${below ? '-mb-1' : '-mt-1'} ${dot}`} />
          </div>
        </motion.div>
      </div>
    </Layer>
  );
};

const PIN_DOTS = ['bg-sarson-500', 'bg-neel-600', 'bg-dhaan-500'];

const Hero = () => {
  const scene = useRef(null);
  const drift = usePointerDrift();
  // The handpump's story starts once the village has finished building itself
  const [stage, replay] = useStatusStory(true, 3200, 5200);
  usePauseOffscreen(scene);

  return (
    <section id="home" onPointerMove={drift.onPointerMove} className="relative overflow-hidden bg-gradient-to-b from-neel-100 via-neel-50 to-white pt-[72px]">
      <div className="mx-auto grid max-w-[1360px] items-center gap-x-2 px-5 pb-16 pt-12 sm:px-8 lg:min-h-[min(820px,calc(100vh-72px))] lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1fr)] lg:pb-14 lg:pt-6">
        <div className="relative z-10 max-w-[600px] xl:ml-[60px]">
          <Headline />
          <motion.p
            className="mt-6 max-w-[33rem] text-lg leading-relaxed text-ink-600 sm:text-xl sm:leading-relaxed"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={enter(DUR.reveal, 0.25)}
          >
            Residents report a broken handpump and follow it until it's fixed. The panchayat runs complaints, projects,
            funds and events from the same record.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={enter(DUR.reveal, 0.35)}>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button as={Link} to="/register" size="lg" className="group">
                Get started <LuArrowRight className="transition-transform duration-hover ease-enter group-hover:translate-x-1" />
              </Button>
              <Button as="a" href="#features" variant="secondary" size="lg">Explore features</Button>
            </div>
            <p className="mt-6 text-[15px] text-ink-500">Works in any phone browser, with nothing to install.</p>
          </motion.div>
        </div>

        <div ref={scene} className="relative mt-20 sm:mt-16 lg:-mr-16 lg:mt-0 xl:-mr-10">
          <Layer drift={drift} depth={-5}><VillageScene assemble living flowing={stage === 2} className="h-auto w-full" /></Layer>

          <Pin at={[8.05, 3.95, 1.25]} delay={1.15} drift={drift} depth={-11} dot={PIN_DOTS[stage]} className="w-[190px] sm:w-[236px]">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-ink-500">
              <LuDroplets className="text-base text-neel-500" aria-hidden="true" />Water
              <button type="button" onClick={replay} className="group -m-2 ml-auto rounded-md p-2 transition-colors duration-hover hover:text-ink-900" aria-label="Replay the complaint's progress">
                <LuRotateCcw className="transition-transform duration-300 ease-enter group-hover:-rotate-45 group-active:-rotate-180" />
              </button>
            </div>
            <p className="mb-2 mt-1 text-sm font-bold leading-snug sm:text-[15px]">Handpump near the school</p>
            <StatusBadge status={STAGES[stage]} />
          </Pin>

          <Pin at={[1.4, 7.65, 1.75]} delay={1.3} drift={drift} depth={-15} stem={34} className="hidden w-[204px] sm:block">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-ink-500"><LuCalendarDays className="text-base text-neel-500" aria-hidden="true" />New event</p>
            <p className="mt-1 text-[15px] font-bold leading-snug">Gram Sabha</p>
            <p className="text-[13px] text-ink-500">11:00 am, Panchayat Bhavan</p>
          </Pin>

          <Pin at={[11.2, 5.9]} delay={1.45} drift={drift} depth={-18} stem={54} dot="bg-sarson-500" below className="hidden w-[210px] sm:block">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-ink-500"><LuHardHat className="text-base text-neel-500" aria-hidden="true" />Project</p>
            <p className="mt-1 text-[15px] font-bold leading-snug">Village road paving</p>
            <div className="mt-2 flex items-center gap-3">
              <Progress value={72} label="Example project progress" className="flex-1" delay={1.7} />
              <span className="text-[13px] font-bold">72%</span>
            </div>
          </Pin>
        </div>
      </div>
    </section>
  );
};

export default Hero;
