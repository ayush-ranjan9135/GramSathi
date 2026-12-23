import React, { useState, useEffect, useContext } from 'react';
import { toast } from 'react-toastify';
import { LuCalendarDays, LuClock, LuMapPin, LuPlus, LuTrash2 } from 'react-icons/lu';
import { getEvents, createEvent, deleteEvent } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { ConfirmDialog, EmptyState, Field, Modal, Page, PageHeader, Select, SkeletonList, StatRow, StatusBadge, SubmitButton, Toolbar } from '../components/ui';
import EventDate from '../components/EventDate';
import { daysUntil, formatTime, isAdmin } from '../utils/format';

const EMPTY_FORM = { title: '', description: '', date: '', time: '', location: '', type: 'Meeting' };
const TYPES = [{ value: 'Meeting', label: 'Gram Sabha meeting' }, 'Health Camp', 'Cultural Program', 'Vaccination Drive', 'Other'];

const statusOf = ({ date }) => {
  const days = daysUntil(date);
  if (days > 0) return 'Upcoming';
  return days === 0 ? 'Today' : 'Past';
};

const EventForm = ({ onClose, onSaved }) => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const bind = (field) => ({ value: formData[field], onChange: (e) => setFormData({ ...formData, [field]: e.target.value }) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createEvent(formData);
      toast.success('Event created successfully');
      onSaved();
    } catch (error) {
      toast.error('Failed to create event');
      setSaving(false);
    }
  };

  return (
    <Modal title="New event" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Event title"><input type="text" className="input" required {...bind('title')} /></Field>
        <Field label="Type"><Select options={TYPES} {...bind('type')} /></Field>
        <Field label="Description"><textarea className="input" rows="3" required {...bind('description')} /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Date"><input type="date" className="input" required {...bind('date')} /></Field>
          <Field label="Time"><input type="time" className="input" required {...bind('time')} /></Field>
        </div>
        <Field label="Place" hint="Everyone in the village gets a notification when you create the event.">
          <input type="text" className="input" required {...bind('location')} />
        </Field>
        <div className="flex justify-end gap-3 pt-1">
          <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
          <SubmitButton busy={saving} busyLabel="Creating">Create event</SubmitButton>
        </div>
      </form>
    </Modal>
  );
};

const Events = () => {
  const { user } = useContext(AuthContext);
  const admin = isAdmin(user);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');

  useEffect(() => { loadEvents(); }, []);

  const loadEvents = async () => {
    try {
      const { data } = await getEvents();
      setEvents(data);
    } catch (error) {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const { _id } = deleting;
    setDeleting(null);
    try {
      await deleteEvent(_id);
      toast.success('Event deleted successfully');
      loadEvents();
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  const term = searchTerm.toLowerCase();
  const filtered = events
    .filter((event) =>
      (event.title.toLowerCase().includes(term) || event.description.toLowerCase().includes(term))
      && (filterType === 'All' || event.type === filterType || statusOf(event) === filterType))
    // Coming events first, soonest at the top; past events after, latest first
    .sort((a, b) => {
      const [da, db] = [daysUntil(a.date), daysUntil(b.date)];
      if ((da < 0) !== (db < 0)) return da < 0 ? 1 : -1;
      return da < 0 ? db - da : da - db;
    });
  const isFiltered = searchTerm || filterType !== 'All';
  const count = (status) => events.filter((event) => statusOf(event) === status).length;
  const addButton = admin && <button type="button" onClick={() => setShowForm(true)} className="btn btn-primary"><LuPlus className="text-lg" />New event</button>;

  return (
    <Page>
      <PageHeader title="Events" description="Gram Sabha meetings, health camps and village programmes." action={addButton} />

      <StatRow
        loading={loading}
        items={[
          { label: 'All events', value: events.length },
          { label: 'Coming up', value: count('Upcoming') + count('Today'), dot: 'bg-neel-500' },
          { label: 'Past', value: count('Past'), dot: 'bg-ink-300' },
        ]}
      />

      <Toolbar search={searchTerm} onSearch={setSearchTerm} placeholder="Search events">
        <Select
          aria-label="Filter events"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          options={[{ value: 'All', label: 'All events' }, 'Upcoming', 'Past', ...TYPES]}
        />
      </Toolbar>

      {loading ? <SkeletonList count={4} className="grid gap-5 md:grid-cols-2" /> : filtered.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((event) => (
            <article key={event._id} className="card flex gap-5 p-5 transition-shadow hover:shadow-lift sm:p-6">
              <EventDate date={event.date} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-semibold leading-snug">{event.title}</h2>
                  {admin && (
                    <button type="button" onClick={() => setDeleting(event)} className="icon-btn -mr-2 -mt-1.5 hover:!bg-laal-50 hover:!text-laal-600" aria-label={`Delete ${event.title}`}>
                      <LuTrash2 className="text-lg" />
                    </button>
                  )}
                </div>
                <p className="mt-1.5 flex flex-wrap items-center gap-2.5 text-[13px] font-medium text-ink-500"><StatusBadge status={statusOf(event)} />{event.type}</p>
                <p className="mt-3 text-ink-600">{event.description}</p>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-semibold text-ink-700">
                  <span className="flex items-center gap-2"><LuClock className="text-neel-500" aria-hidden="true" />{formatTime(event.time)}</span>
                  <span className="flex items-center gap-2"><LuMapPin className="text-neel-500" aria-hidden="true" />{event.location}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState icon={LuCalendarDays} title={isFiltered ? 'No matching events' : 'No events yet'} action={!isFiltered && addButton}>
          {isFiltered ? 'Try a different search or filter.' : 'Meetings, camps and programmes will be listed here.'}
        </EmptyState>
      )}

      {showForm && <EventForm onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); loadEvents(); }} />}
      {deleting && (
        <ConfirmDialog title="Delete this event?" confirmLabel="Delete event" onConfirm={handleDelete} onCancel={() => setDeleting(null)}>
          "{deleting.title}" will be removed for everyone. This can't be undone.
        </ConfirmDialog>
      )}
    </Page>
  );
};

export default Events;
