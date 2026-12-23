import React from 'react';
import { LuBell, LuCheck, LuDroplets, LuMegaphone } from 'react-icons/lu';
import { BarList, Progress, StatusBadge } from '../ui';
import { rupees } from '../../utils/format';
import Reveal from './Reveal';

const Tile = ({ title, children, visual, className = '', textClass = 'text-ink-600', delay }) => (
  <Reveal delay={delay} className={`group flex flex-col overflow-hidden rounded-[20px] ${className}`}>
    <div className="p-6 pb-0 sm:p-8 sm:pb-0">
      <h3 className="text-[28px] font-bold leading-tight tracking-[-0.015em]">{title}</h3>
      <p className={`mt-2 max-w-[46ch] ${textClass}`}>{children}</p>
    </div>
    <div className="flex flex-1 flex-col justify-end p-6 sm:p-8" aria-hidden="true">
      <div className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5">{visual}</div>
    </div>
  </Reveal>
);

const Panel = ({ className = '', children }) => (
  <div className={`rounded-xl bg-white p-4 text-ink-900 shadow-lift ring-1 ring-ink-900/5 sm:p-5 ${className}`}>{children}</div>
);

const ComplaintVisual = () => (
  <div className="relative">
    <Panel className="ml-auto w-[88%] opacity-60">
      <div className="flex items-center justify-between gap-3"><span className="font-semibold">Streetlight out at the temple</span><StatusBadge status="Pending" /></div>
    </Panel>
    <Panel className="relative ml-auto -mt-3 w-[94%] opacity-80">
      <div className="flex items-center justify-between gap-3"><span className="font-semibold">Potholes near the health centre</span><StatusBadge status="In Progress" /></div>
    </Panel>
    <Panel className="relative -mt-3 sm:!p-7">
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neel-50 text-xl text-neel-600"><LuDroplets /></span>
        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-xl font-semibold leading-snug">Handpump near the school</span><StatusBadge status="Resolved" />
          </div>
          <p className="mt-0.5 text-sm text-ink-500">Water, high priority, Ward 3</p>
        </div>
      </div>
      <ol className="mt-5 grid grid-cols-3 gap-2 text-[13px] font-semibold">
        {['Pending', 'In progress', 'Resolved'].map((label) => (
          <li key={label}>
            <span className="mb-2 block h-1.5 rounded-full bg-dhaan-500" />{label}
          </li>
        ))}
      </ol>
      <div className="mt-4 rounded-lg bg-dhaan-50 px-4 py-3 text-sm">
        <p className="font-bold text-dhaan-700">How it was resolved</p>
        <p className="text-ink-700">New washer fitted and pump tested on Tuesday.</p>
      </div>
    </Panel>
  </div>
);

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
          visual={<ComplaintVisual />}
        >
          Residents report problems with water, roads, electricity or sanitation, and can add a photo. Workers and admins update
          the status and write down how it was fixed.
        </Tile>

        <Tile
          title="Projects"
          className="border border-ink-200 bg-white lg:col-span-5"
          delay={80}
          visual={(
            <div className="space-y-4">
              {[['School road paving', 72, 'bg-neel-600'], ['Community hall repair', 100, 'bg-dhaan-500']].map(([name, value, tone]) => (
                <div key={name}>
                  <div className="mb-2 flex justify-between text-[15px] font-semibold"><span>{name}</span><span>{value}%</span></div>
                  <Progress value={value} tone={tone} />
                </div>
              ))}
            </div>
          )}
        >
          Track each work's budget, spending, contractor, dates and progress.
        </Tile>

        <Tile
          title="Funds"
          className="bg-sarson-100 lg:col-span-5"
          textClass="text-ink-700"
          delay={120}
          visual={(
            <Panel>
              <BarList
                format={rupees}
                data={[{ label: 'Infrastructure', value: 2000000 }, { label: 'Sanitation', value: 420000 }, { label: 'Education', value: 310000 }]}
              />
            </Panel>
          )}
        >
          Record every grant and donation, then see received, spent and balance.
        </Tile>

        <Tile
          title="Schemes"
          className="border border-ink-200 bg-white lg:col-span-4"
          visual={(
            <ul className="space-y-2.5 font-semibold">
              {['Aadhaar card', 'Age proof', 'Bank passbook'].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-dhaan-500 text-sm text-white"><LuCheck /></span>{item}
                </li>
              ))}
            </ul>
          )}
        >
          Eligibility, documents and benefits for each welfare scheme.
        </Tile>

        <Tile
          title="Events"
          className="bg-dhaan-100 lg:col-span-4"
          textClass="text-ink-700"
          delay={80}
          visual={(
            <div className="flex gap-3">
              {[['28', 'Gram Sabha'], ['1', 'Eye camp'], ['6', 'Polio drive']].map(([day, name], index) => (
                <div key={name} className="min-w-0 flex-1 overflow-hidden rounded-xl bg-white text-center shadow-card">
                  <div className="bg-dhaan-600 py-1.5 text-[13px] font-bold leading-none text-white">{index ? 'Jan' : 'Dec'}</div>
                  <div className="pt-2.5 font-display text-4xl font-bold leading-none">{day}</div>
                  <div className="px-1 pb-3 pt-1 text-[13px] font-semibold leading-tight text-ink-600">{name}</div>
                </div>
              ))}
            </div>
          )}
        >
          Gram Sabha meetings, health camps, vaccination drives and festivals.
        </Tile>

        <Tile
          title="Notifications"
          className="border border-ink-200 bg-white md:col-span-2 lg:col-span-4"
          delay={160}
          visual={(
            <div className="space-y-2.5">
              {[[LuBell, 'New event', 'Free eye check-up camp'], [LuMegaphone, 'New complaint', 'Drain overflowing on Main Road']].map(([Icon, title, text]) => (
                <div key={title} className="flex items-center gap-3 rounded-xl bg-neel-50 px-3.5 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neel-600 text-white"><Icon /></span>
                  <div className="min-w-0 text-sm leading-snug"><p className="font-bold">{title}</p><p className="truncate text-ink-600">{text}</p></div>
                </div>
              ))}
            </div>
          )}
        >
          Everyone hears about new events. Admins hear about new complaints.
        </Tile>
      </div>
    </div>
  </section>
);

export default Features;
