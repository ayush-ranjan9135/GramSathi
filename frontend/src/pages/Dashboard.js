import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'react-toastify';
import { LuCalendarDays, LuCheck, LuClock, LuDownload, LuMapPin, LuMegaphone } from 'react-icons/lu';
import { AuthContext } from '../context/AuthContext';
import { getComplaintStats, getComplaints, getProjectStats, getFundStats, getUpcomingEvents, updateComplaint } from '../services/api';
import {
  AnimatedModal, Badge, BarList, Button, Card, EmptyState, ErrorState, Page, PageHeader, PriorityLabel, Progress, Skeleton, StatRow, StatusBadge,
} from '../components/ui';
import { useComplaintActions } from '../components/useComplaintActions';
import { userIdOf } from '../context/UnreadContext';
import { CountUp, DUR, Glow, LoadSwap, Stagger, StaggerItem, enter, leave, useFirstVisit, usePauseOffscreen } from '../motion';
import EventDate from '../components/EventDate';
import { downloadCsv, formatDate, formatTime, isAdmin, relativeDay, rupees } from '../utils/format';

const toBars = (rows, key) => (rows || []).map((row) => ({ label: row._id, value: row[key] }));

const FundSummary = ({ funds, loading, intro }) => {
  const card = useRef(null);
  usePauseOffscreen(card);
  const received = funds?.totalReceived || 0;
  const spent = funds?.totalSpent || 0;
  const share = received ? Math.round((spent / received) * 100) : 0;
  const figure = (value, width) => (loading ? <Skeleton className={`h-full !bg-neel-700 ${width}`} /> : <CountUp value={value} format={rupees} play={intro} />);
  return (
    <section ref={card} className="relative mb-6 overflow-hidden rounded-card bg-neel-800 p-6 text-white shadow-card sm:p-7">
      {/* A very soft light, drawn once as a gradient and only ever moved */}
      <div className="loop pointer-events-none absolute inset-0 animate-drift bg-[radial-gradient(closest-side,rgba(107,134,212,.34),transparent)]" aria-hidden="true" />
      <div className="relative flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <p className="font-medium text-neel-200">Balance available</p>
          <div className="mt-1 h-[44px] font-display text-[44px] font-bold leading-none tracking-[-0.02em] sm:h-[54px] sm:text-[54px]">{figure(funds?.balance, 'w-56')}</div>
        </div>
        <dl className="flex gap-8 sm:gap-10">
          <div>
            <dt className="text-sm text-neel-200">Received</dt>
            <dd className="mt-0.5 h-8 font-display text-2xl font-semibold">{figure(received, 'w-28')}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-2 text-sm text-neel-200"><span className="h-2 w-2 rounded-full bg-sarson-400" />Spent on projects</dt>
            <dd className="mt-0.5 h-8 font-display text-2xl font-semibold">{figure(spent, 'w-28')}</dd>
          </div>
        </dl>
      </div>
      <Progress value={share} tone="bg-sarson-400" className="relative mt-6 !h-2.5 !bg-neel-600" label="Share of funds spent" play={intro} start={!loading} />
      <p className="relative mt-2 text-sm text-neel-200"><CountUp value={share} play={intro} start={!loading} />% of funds received have been spent</p>
    </section>
  );
};

const ProjectProgress = ({ projects, intro }) => {
  const total = projects?.total || 0;
  const rows = [
    { label: 'Completed', value: projects?.completed || 0, tone: 'bg-dhaan-500' },
    { label: 'Ongoing', value: projects?.ongoing || 0, tone: 'bg-neel-500' },
    { label: 'Planned or delayed', value: total - (projects?.completed || 0) - (projects?.ongoing || 0), tone: 'bg-ink-300' },
  ];
  return (
    <>
      <p className="font-display text-4xl font-bold leading-none">
        <CountUp value={total} play={intro} /><span className="ml-2 font-sans text-base font-medium text-ink-500">{total === 1 ? 'project' : 'projects'} in total</span>
      </p>
      <div className="mt-5 h-3 overflow-hidden rounded-full bg-ink-100" aria-hidden="true">
        <motion.div className="flex h-full gap-0.5" initial={intro ? { x: '-100%' } : false} animate={{ x: 0 }} transition={enter(DUR.fill)}>
          {rows.map(({ label, value, tone }) => value > 0 && <div key={label} className={tone} style={{ flexGrow: value }} />)}
        </motion.div>
      </div>
      <dl className="mt-5 space-y-3">
        {rows.map(({ label, value, tone }) => (
          <div key={label} className="flex items-center justify-between">
            <dt className="flex items-center gap-2.5 text-ink-600"><span className={`h-2.5 w-2.5 rounded-full ${tone}`} />{label}</dt>
            <dd className="font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
};

const Lines = ({ count = 4, height = 'h-8' }) => <div className="space-y-5">{Array.from({ length: count }, (_, n) => <Skeleton key={n} className={height} />)}</div>;

const ComplaintRow = ({ complaint, admin, phase, glowing, onResolve }) => {
  const open = complaint.status !== 'Resolved' && complaint.status !== 'Rejected';
  return (
    <li className={`relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2.5 px-5 py-3.5 sm:px-6 ${admin ? 'sm:grid-cols-[minmax(0,1fr)_96px_100px]' : 'sm:grid-cols-[minmax(0,1fr)_96px]'}`}>
      <Glow show={glowing} />
      <div className="relative col-span-2 sm:col-span-1">
        <p className="font-semibold leading-snug">{complaint.title}</p>
        <p className="mt-0.5 flex flex-wrap gap-x-3 text-[13px] text-ink-500">
          <span>{complaint.category}</span>
          <PriorityLabel priority={complaint.priority} />
          <span>{formatDate(complaint.createdAt)}</span>
        </p>
      </div>
      <span className="relative flex"><StatusBadge status={complaint.status} /></span>
      {admin && (
        <span className="relative flex sm:min-h-[36px]">
          <AnimatePresence initial={false}>
            {(open || phase !== 'idle') && (
              <motion.span key="resolve" className="flex w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.9, transition: leave() }}>
                <Button
                  variant={phase === 'done' ? 'success' : 'secondary'}
                  size="sm"
                  className="w-full"
                  status={phase}
                  busyLabel="Saving"
                  onClick={() => onResolve(complaint._id)}
                  aria-label={`Resolve: ${complaint.title}`}
                >
                  <LuCheck className="text-base text-dhaan-600" /> Resolve
                </Button>
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      )}
    </li>
  );
};

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const admin = isAdmin(user);
  const [stats, setStats] = useState({});
  const [events, setEvents] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const { change, glowing, phaseOf } = useComplaintActions(setComplaints);
  // Numbers and bars introduce themselves once per visit, not on every return to this page
  const intro = useFirstVisit(`dashboard:${userIdOf(user)}`);

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadDashboard = async () => {
    try {
      const [complaintList, upcoming, ...adminStats] = await Promise.all([
        getComplaints(),
        getUpcomingEvents(),
        ...(admin ? [getComplaintStats(), getProjectStats(), getFundStats()] : []),
      ]);
      setComplaints(complaintList.data);
      setEvents(upcoming.data.slice(0, 3));
      if (admin) {
        const [complaintStats, projects, funds] = adminStats;
        setStats({ complaints: complaintStats.data, projects: projects.data, funds: funds.data });
      }
      setFailed(false);
    } catch (error) {
      console.error(error);
      setFailed(true);
      toast.error('Some dashboard data could not be loaded');
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = (id) => change(id, { status: 'Resolved' }, {
    request: () => updateComplaint(id, { status: 'Resolved' }),
    success: 'Complaint resolved',
    failure: 'Failed to resolve. Nothing was changed, please try again.',
    reload: loadDashboard,
    linger: true,
  });

  const retry = () => { setLoading(true); loadDashboard(); };

  const exportFunds = () => downloadCsv('gramsathi-funds-by-category.csv', [
    ['Category', 'Amount (INR)'],
    ...toBars(stats.funds?.categoryWise, 'total').map(({ label, value }) => [label, value]),
  ]);

  const count = (status) => complaints.filter((complaint) => complaint.status === status).length;
  const recent = complaints.slice(0, 5);
  const resident = user?.role === 'villager';

  return (
    <Page>
      <PageHeader
        title={`Namaste, ${user?.name?.split(' ')[0] || ''}`}
        description={admin ? "Here's where the village's work stands." : resident ? 'Your complaints and what is coming up in the village.' : 'Complaints that need work, and what is coming up.'}
        action={resident && <Button as={Link} to="/complaints"><LuMegaphone className="text-lg" />Report a problem</Button>}
      />

      {admin && <FundSummary funds={stats.funds} loading={loading} intro={intro} />}

      <StatRow
        loading={loading}
        intro={intro}
        items={[
          { label: resident ? 'Your complaints' : 'All complaints', value: complaints.length },
          { label: 'Pending', value: count('Pending'), dot: 'bg-sarson-400' },
          { label: 'In progress', value: count('In Progress') + count('Assigned'), dot: 'bg-neel-500' },
          { label: 'Resolved', value: count('Resolved'), dot: 'bg-dhaan-500' },
        ]}
      />

      <Stagger play still={!intro} gap={0.06} className="grid gap-6 lg:grid-cols-3">
        <StaggerItem className="lg:col-span-2">
          <Card
            className="h-full"
            title={resident ? 'Your recent complaints' : 'Recent complaints'}
            action={<Link to="/complaints" className="link text-sm">View all</Link>}
            bodyClass=""
          >
            <LoadSwap loading={loading} skeleton={<div className="px-6 py-4"><Lines count={5} height="h-10" /></div>}>
              {failed && !complaints.length ? <ErrorState bare what="complaints" onRetry={retry} /> : recent.length ? (
                <ul className="divide-y divide-ink-100">
                  {recent.map((complaint) => (
                    <ComplaintRow
                      key={complaint._id}
                      complaint={complaint}
                      admin={admin}
                      phase={phaseOf(complaint._id, 'Resolved')}
                      glowing={glowing === complaint._id}
                      onResolve={handleResolve}
                    />
                  ))}
                </ul>
              ) : (
                <EmptyState bare art="complaints" title="No complaints yet">
                  {resident ? 'When something in the village needs fixing, report it here and follow its status.' : 'Complaints from residents will appear here.'}
                </EmptyState>
              )}
            </LoadSwap>
          </Card>
        </StaggerItem>

        <StaggerItem>
          <Card className="h-full" title="Upcoming events" action={<Link to="/events" className="link text-sm">View all</Link>} bodyClass="p-2.5">
            <LoadSwap loading={loading} skeleton={<div className="p-2.5"><Lines count={3} height="h-[62px]" /></div>}>
              {failed && !events.length ? <ErrorState bare what="events" onRetry={retry} /> : events.length ? (
                <ul>
                  {events.map((event) => (
                    <li key={event._id}>
                      <button type="button" onClick={() => setSelectedEvent(event)} className="lift flex w-full items-center gap-4 rounded-lg p-2.5 text-left hover:bg-white">
                        <EventDate date={event.date} />
                        <span className="min-w-0">
                          <span className="block font-semibold leading-snug">{event.title}</span>
                          <span className="mt-0.5 block text-[13px] text-ink-500">{relativeDay(event.date)}, {formatTime(event.time)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState bare art="events" title="No upcoming events">Meetings and camps will show here once they are scheduled.</EmptyState>
              )}
            </LoadSwap>
          </Card>
        </StaggerItem>

        {admin && (
          <>
            <StaggerItem>
              <Card
                className="h-full"
                title="Funds by category"
                action={stats.funds?.categoryWise?.length > 0 && (
                  <Button variant="quiet" size="sm" onClick={exportFunds} className="-mr-2"><LuDownload className="text-base" /> Export</Button>
                )}
              >
                <LoadSwap loading={loading} skeleton={<Lines />}>
                  <BarList data={toBars(stats.funds?.categoryWise, 'total')} format={rupees} intro={intro} empty="No fund entries yet." />
                </LoadSwap>
              </Card>
            </StaggerItem>
            <StaggerItem>
              <Card className="h-full" title="Complaints by category">
                <LoadSwap loading={loading} skeleton={<Lines />}>
                  <BarList data={toBars(stats.complaints?.categoryStats, 'count')} intro={intro} empty="No complaints yet." />
                </LoadSwap>
              </Card>
            </StaggerItem>
            <StaggerItem>
              <Card className="h-full" title="Project progress">
                <LoadSwap loading={loading} skeleton={<Lines />}><ProjectProgress projects={stats.projects} intro={intro} /></LoadSwap>
              </Card>
            </StaggerItem>
          </>
        )}
      </Stagger>

      <AnimatePresence>
        {selectedEvent && (
          <AnimatedModal key="event" title={selectedEvent.title} onClose={() => setSelectedEvent(null)}>
            <div className="flex flex-wrap gap-2">
              <Badge tone="neel">{selectedEvent.type}</Badge>
              <Badge tone="dhaan">{relativeDay(selectedEvent.date)}</Badge>
            </div>
            <p className="mt-4 whitespace-pre-line text-ink-700">{selectedEvent.description}</p>
            <dl className="mt-6 space-y-3 border-t border-ink-100 pt-5">
              {[
                [LuCalendarDays, 'Date', formatDate(selectedEvent.date)],
                [LuClock, 'Time', formatTime(selectedEvent.time)],
                [LuMapPin, 'Place', selectedEvent.location],
              ].map(([Icon, label, value]) => (
                <div key={label} className="flex items-center gap-3">
                  <Icon className="text-xl text-neel-500" aria-hidden="true" />
                  <dt className="w-14 text-ink-500">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </AnimatedModal>
        )}
      </AnimatePresence>
    </Page>
  );
};

export default Dashboard;
