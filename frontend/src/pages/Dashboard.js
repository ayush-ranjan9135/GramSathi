import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { LuCalendarDays, LuCheck, LuClock, LuDownload, LuMapPin, LuMegaphone } from 'react-icons/lu';
import { AuthContext } from '../context/AuthContext';
import { getComplaintStats, getComplaints, getProjectStats, getFundStats, getUpcomingEvents, updateComplaint } from '../services/api';
import { BarList, Badge, Card, EmptyState, Modal, Page, PageHeader, PriorityLabel, Progress, Skeleton, StatRow, StatusBadge } from '../components/ui';
import EventDate from '../components/EventDate';
import { downloadCsv, formatDate, formatTime, isAdmin, relativeDay, rupees } from '../utils/format';

const toBars = (rows, key) => (rows || []).map((row) => ({ label: row._id, value: row[key] }));

const FundSummary = ({ funds, loading }) => {
  const received = funds?.totalReceived || 0;
  const spent = funds?.totalSpent || 0;
  const share = received ? Math.round((spent / received) * 100) : 0;
  return (
    <section className="mb-6 overflow-hidden rounded-card bg-neel-800 p-6 text-white sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <p className="font-medium text-neel-200">Balance available</p>
          <p className="mt-1 font-display text-[44px] font-bold leading-none tracking-[-0.02em] sm:text-[54px]">
            {loading ? <Skeleton className="mt-2 h-11 w-56 !bg-neel-700" /> : rupees(funds?.balance)}
          </p>
        </div>
        <dl className="flex gap-8 sm:gap-10">
          <div>
            <dt className="text-sm text-neel-200">Received</dt>
            <dd className="mt-0.5 font-display text-2xl font-semibold">{rupees(received)}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-2 text-sm text-neel-200"><span className="h-2 w-2 rounded-full bg-sarson-400" />Spent on projects</dt>
            <dd className="mt-0.5 font-display text-2xl font-semibold">{rupees(spent)}</dd>
          </div>
        </dl>
      </div>
      <Progress value={share} tone="bg-sarson-400" className="mt-6 !h-2.5 !bg-neel-600" label="Share of funds spent" />
      <p className="mt-2 text-sm text-neel-200">{share}% of funds received have been spent</p>
    </section>
  );
};

const ProjectProgress = ({ projects }) => {
  const total = projects?.total || 0;
  const rows = [
    { label: 'Completed', value: projects?.completed || 0, tone: 'bg-dhaan-500' },
    { label: 'Ongoing', value: projects?.ongoing || 0, tone: 'bg-neel-500' },
    { label: 'Planned or delayed', value: total - (projects?.completed || 0) - (projects?.ongoing || 0), tone: 'bg-ink-300' },
  ];
  return (
    <>
      <p className="font-display text-4xl font-bold leading-none">
        {total}<span className="ml-2 font-sans text-base font-medium text-ink-500">{total === 1 ? 'project' : 'projects'} in total</span>
      </p>
      <div className="mt-5 flex h-3 gap-0.5 overflow-hidden rounded-full bg-ink-100" aria-hidden="true">
        {rows.map(({ label, value, tone }) => value > 0 && <div key={label} className={tone} style={{ flexGrow: value }} />)}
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

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const admin = isAdmin(user);
  const [stats, setStats] = useState({});
  const [events, setEvents] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);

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
    } catch (error) {
      console.error(error);
      toast.error('Some dashboard data could not be loaded');
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (id) => {
    try {
      await updateComplaint(id, { status: 'Resolved' });
      toast.success('Complaint resolved');
      loadDashboard();
    } catch (error) {
      toast.error('Failed to resolve');
    }
  };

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
        action={resident && <Link to="/complaints" className="btn btn-primary"><LuMegaphone className="text-lg" />Report a problem</Link>}
      />

      {admin && <FundSummary funds={stats.funds} loading={loading} />}

      <StatRow
        loading={loading}
        items={[
          { label: resident ? 'Your complaints' : 'All complaints', value: complaints.length },
          { label: 'Pending', value: count('Pending'), dot: 'bg-sarson-400' },
          { label: 'In progress', value: count('In Progress') + count('Assigned'), dot: 'bg-neel-500' },
          { label: 'Resolved', value: count('Resolved'), dot: 'bg-dhaan-500' },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card
          className="lg:col-span-2"
          title={resident ? 'Your recent complaints' : 'Recent complaints'}
          action={<Link to="/complaints" className="link text-sm">View all</Link>}
          bodyClass=""
        >
          {loading ? (
            <div className="space-y-5 p-6">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-9" />)}</div>
          ) : recent.length ? (
            <ul className="divide-y divide-ink-100">
              {recent.map((complaint) => (
                <li key={complaint._id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5 sm:px-6">
                  <div className="min-w-[200px] flex-1">
                    <p className="font-semibold leading-snug">{complaint.title}</p>
                    <p className="mt-0.5 flex flex-wrap gap-x-3 text-[13px] text-ink-500">
                      <span>{complaint.category}</span>
                      <PriorityLabel priority={complaint.priority} />
                      <span>{formatDate(complaint.createdAt, { day: 'numeric', month: 'short' })}</span>
                    </p>
                  </div>
                  <StatusBadge status={complaint.status} />
                  {admin && (complaint.status === 'Resolved' || complaint.status === 'Rejected'
                    ? <span className="hidden w-[98px] sm:block" />
                    : (
                      <button type="button" onClick={() => handleResolve(complaint._id)} className="btn btn-sm btn-secondary" aria-label={`Resolve: ${complaint.title}`}>
                        <LuCheck className="text-base text-dhaan-600" /> Resolve
                      </button>
                    ))}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState bare icon={LuMegaphone} title="No complaints yet">
              {resident ? 'When something in the village needs fixing, report it here and follow its status.' : 'Complaints from residents will appear here.'}
            </EmptyState>
          )}
        </Card>

        <Card title="Upcoming events" action={<Link to="/events" className="link text-sm">View all</Link>} bodyClass="p-2.5">
          {loading ? (
            <div className="space-y-4 p-3">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-14" />)}</div>
          ) : events.length ? (
            <ul>
              {events.map((event) => (
                <li key={event._id}>
                  <button type="button" onClick={() => setSelectedEvent(event)} className="flex w-full items-center gap-4 rounded-lg p-2.5 text-left transition hover:bg-ink-50">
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
            <EmptyState bare icon={LuCalendarDays} title="No upcoming events">Meetings and camps will show here once they are scheduled.</EmptyState>
          )}
        </Card>

        {admin && !loading && (
          <>
            <Card
              title="Funds by category"
              action={stats.funds?.categoryWise?.length > 0 && (
                <button type="button" onClick={exportFunds} className="btn btn-sm btn-quiet -mr-2"><LuDownload className="text-base" /> Export</button>
              )}
            >
              <BarList data={toBars(stats.funds?.categoryWise, 'total')} format={rupees} empty="No fund entries yet." />
            </Card>
            <Card title="Complaints by category">
              <BarList data={toBars(stats.complaints?.categoryStats, 'count')} empty="No complaints yet." />
            </Card>
            <Card title="Project progress"><ProjectProgress projects={stats.projects} /></Card>
          </>
        )}
      </div>

      {selectedEvent && (
        <Modal title={selectedEvent.title} onClose={() => setSelectedEvent(null)}>
          <div className="flex flex-wrap gap-2">
            <Badge tone="neel">{selectedEvent.type}</Badge>
            <Badge tone="dhaan">{relativeDay(selectedEvent.date)}</Badge>
          </div>
          <p className="mt-4 whitespace-pre-line text-ink-700">{selectedEvent.description}</p>
          <dl className="mt-6 space-y-3 border-t border-ink-100 pt-5">
            {[
              [LuCalendarDays, 'Date', formatDate(selectedEvent.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })],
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
        </Modal>
      )}
    </Page>
  );
};

export default Dashboard;
