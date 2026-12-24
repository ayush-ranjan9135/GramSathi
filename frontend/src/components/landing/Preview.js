import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { LuCalendarDays, LuHardHat, LuIndianRupee, LuLayoutDashboard, LuMegaphone, LuScrollText } from 'react-icons/lu';
import { GLIDE, Reveal, enter, leave, useMedia } from '../../motion';

const SCREENS = [
  { id: 'dashboard', icon: LuLayoutDashboard, label: 'Dashboard', text: 'Balance, open complaints and upcoming events the moment you log in.' },
  { id: 'complaints', icon: LuMegaphone, label: 'Complaints', text: 'Search and filter every report, then start work, resolve or reject it.' },
  { id: 'projects', icon: LuHardHat, label: 'Projects', text: 'Budget against spending, with the contractor a tap away.' },
  { id: 'funds', icon: LuIndianRupee, label: 'Funds', text: 'Where the money came from and which category it went to.' },
  { id: 'events', icon: LuCalendarDays, label: 'Events', text: 'What is coming up, where, and at what time.' },
  { id: 'schemes', icon: LuScrollText, label: 'Schemes', text: 'Everything a family needs to know before they apply.' },
];

const source = (name) => `${process.env.PUBLIC_URL}/preview/${name}.webp`;

/** Resolves when both captures are ready to paint, so switching never flashes an empty frame. */
const loadScreen = (id) => Promise.all([id, `${id}-phone`].map((name) => {
  const image = new Image();
  image.src = source(name);
  return image.decode().catch(() => {});
}));

const Screen = ({ name, alt, width, height }) => (
  <div className="relative" style={{ aspectRatio: `${width} / ${height}` }}>
    <AnimatePresence initial={false}>
      <motion.img
        key={name}
        src={source(name)}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        className="absolute inset-0 block h-full w-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: enter() }}
        exit={{ opacity: 0, transition: { ...leave(), delay: 0.2 } }}
      />
    </AnimatePresence>
  </div>
);

const Preview = () => {
  const reduced = useReducedMotion();
  const wide = useMedia('(min-width: 640px)');
  const frame = useRef(null);
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'center center'] });
  const rotateX = useTransform(scrollYProgress, [0.1, 0.9], [16, 0]);
  const scale = useTransform(scrollYProgress, [0.1, 0.9], [0.94, 1]);
  const phoneX = useTransform(scrollYProgress, [0.35, 0.95], [110, 0]);
  const phoneOpacity = useTransform(scrollYProgress, [0.35, 0.6], [0, 1]);
  const [index, setIndex] = useState(0);
  const tabs = useRef([]);
  const screen = SCREENS[index];
  // The tab answers at once; the picture follows when it has loaded
  const [shown, setShown] = useState(SCREENS[0]);
  useEffect(() => {
    let current = true;
    if (screen.id !== shown.id) loadScreen(screen.id).then(() => current && setShown(screen));
    return () => { current = false; };
  }, [screen, shown.id]);

  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (index + step + SCREENS.length) % SCREENS.length;
    setIndex(next);
    tabs.current[next].focus();
  };

  return (
    <section className="overflow-hidden bg-neel-900 py-20 text-white sm:py-28" aria-labelledby="preview-heading">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
          <h2 id="preview-heading" className="max-w-xl text-[clamp(34px,4.4vw,56px)] font-bold leading-[1.03] tracking-[-0.025em]">
            See it before you sign up
          </h2>
          <p className="max-w-sm text-neel-200">These are real screens from the app, filled with sample data for a made-up village.</p>
        </Reveal>

        <div role="tablist" aria-label="App screens" onKeyDown={onKeyDown} className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {SCREENS.map(({ id, icon: Icon, label }, i) => (
            <button
              key={id}
              ref={(node) => { tabs.current[i] = node; }}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={i === index}
              aria-controls="preview-panel"
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
              onPointerEnter={() => loadScreen(id)}
              className={`relative flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg px-4 text-[15px] font-semibold transition-colors duration-hover ${
                i === index ? 'text-ink-900' : 'text-neel-100 hover:bg-white/10 active:bg-white/20'
              }`}
            >
              {i === index && <motion.span layoutId="preview-tab" className="absolute inset-0 rounded-lg bg-sarson-400" transition={GLIDE} />}
              <Icon className="relative z-10 text-lg" aria-hidden="true" /><span className="relative z-10">{label}</span>
            </button>
          ))}
        </div>

        <div role="tabpanel" id="preview-panel" aria-labelledby={`tab-${screen.id}`}>
          <motion.p key={screen.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={enter()} className="mb-8 mt-4 min-h-[48px] text-lg text-neel-100 sm:min-h-0">{screen.text}</motion.p>
          <div ref={frame} className="relative [perspective:1400px] sm:pb-10 lg:pr-24">
            {/* A shrunken desktop capture is unreadable on a phone, so phones get the phone view */}
            <motion.div style={reduced ? undefined : { rotateX, scale }} className="hidden origin-bottom overflow-hidden rounded-2xl bg-ink-50 shadow-float ring-1 ring-white/15 sm:block">
              <div className="flex h-10 items-center gap-1.5 border-b border-ink-200 bg-white px-4" aria-hidden="true">
                {[1, 2, 3].map((n) => <span key={n} className="h-2.5 w-2.5 rounded-full bg-ink-200" />)}
              </div>
              <Screen name={shown.id} alt={`GramSathi ${shown.label.toLowerCase()} page on a computer`} width={1600} height={1000} />
            </motion.div>
            <motion.div
              style={reduced || !wide ? undefined : { x: phoneX, opacity: phoneOpacity }}
              className="mx-auto w-[82%] max-w-[320px] overflow-hidden rounded-[30px] border-[6px] border-ink-900 bg-white shadow-float ring-1 ring-white/25 sm:absolute sm:bottom-0 sm:right-3 sm:w-[27%] sm:max-w-[250px] sm:rounded-[26px] lg:right-0"
            >
              <Screen name={`${shown.id}-phone`} alt={`GramSathi ${shown.label.toLowerCase()} page on a phone`} width={600} height={1216} />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Preview;
