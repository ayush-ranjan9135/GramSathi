import React, { useState, useEffect, useContext } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'react-toastify';
import { LuCalendarDays, LuImage, LuMapPin, LuPlus, LuUser } from 'react-icons/lu';
import { getComplaints, createComplaint, updateComplaint } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import {
  AnimatedModal, Button, EmptyState, ErrorState, Field, FilterMenu, Page, PageHeader, PriorityLabel, Select, Skeleton, SkeletonCards,
  StatRow, StatusBadge, SubmitButton, Toolbar,
} from '../components/ui';
import { AnimatedItem, AnimatedList, Form, Glow, LoadSwap, SPRING, Slide, useFirstVisit, useSave } from '../motion';
import { useComplaintActions } from '../components/useComplaintActions';
import { COMPLAINT_CATEGORIES, COMPLAINT_ICONS } from '../components/categories';
import { formatDate, isAdmin, isStaff } from '../utils/format';

const EMPTY_FORM = { title: '', description: '', category: 'Water', priority: 'Medium', address: '', photo: '' };

const ComplaintForm = ({ onClose, onCreated }) => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const { status, run } = useSave();
  const set = (field) => (e) => setFormData((current) => ({ ...current, [field]: e.target.value }));

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setFormData((current) => ({ ...current, photo: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => run(() => {
    const { photo, ...complaint } = formData;
    // The API stores photos as a list
    return createComplaint({ ...complaint, photos: photo ? [photo] : [] });
  }, {
    success: 'Complaint submitted successfully',
    failure: (error) => error.response?.data?.message || 'Failed to submit complaint',
    saved: onCreated,
    after: onClose,
  });

  return (
    <AnimatedModal title="Report a problem" onClose={onClose}>
      <Form onSubmit={handleSubmit} className="space-y-5">
        <Field label="What is the problem?">
          <input type="text" className="input" placeholder="Handpump near the school is broken" value={formData.title} onChange={set('title')} required />
        </Field>
        <Field label="Details">
          <textarea className="input" rows="4" placeholder="Since when, and who is affected?" value={formData.description} onChange={set('description')} required />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category"><Select options={COMPLAINT_CATEGORIES} value={formData.category} onChange={set('category')} /></Field>
          <Field label="Priority"><Select options={['Low', 'Medium', 'High']} value={formData.priority} onChange={set('priority')} /></Field>
        </div>
        <Field label="Place (optional)">
          <input type="text" className="input" placeholder="Ward, street or landmark" value={formData.address} onChange={set('address')} />
        </Field>
        <div>
          <span className="field-label">Photo (optional)</span>
          <label className="flex cursor-pointer items-center gap-4 rounded-lg border border-dashed border-ink-300 p-3 transition duration-hover ease-enter focus-within:border-neel-500 focus-within:ring-4 focus-within:ring-neel-500/15 hover:border-neel-400 hover:bg-neel-50 active:bg-neel-100">
            {formData.photo
              ? <motion.img key={formData.photo} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={SPRING} src={formData.photo} alt="Selected" className="h-16 w-20 rounded-md object-cover" />
              : <span className="flex h-16 w-20 items-center justify-center rounded-md bg-ink-100 text-2xl text-ink-500"><LuImage aria-hidden="true" /></span>}
            <span className="font-semibold text-neel-600">{formData.photo ? 'Choose a different photo' : 'Add a photo'}</span>
            <input type="file" accept="image/*" className="sr-only" onChange={handlePhotoChange} />
          </label>
        </div>
        <div className="flex justify-end gap-3 pt-1">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <SubmitButton status={status} busyLabel="Submitting">Submit complaint</SubmitButton>
        </div>
      </Form>
    </AnimatedModal>
  );
};

const ResolveForm = ({ complaint, onClose, onResolved }) => {
  const [note, setNote] = useState('');
  const { status, run } = useSave();
  const handleSubmit = () => {
    if (!note.trim()) {
      toast.error('Please enter resolution note');
      return false;
    }
    const changes = { status: 'Resolved', resolutionNote: note };
    return run(() => updateComplaint(complaint._id, changes), {
      success: 'Complaint resolved successfully',
      failure: 'Failed to resolve complaint. Nothing was changed, please try again.',
      // The window closes first, so the card can be seen turning green
      after: () => { onClose(); onResolved(complaint._id, changes); },
    });
  };
  return (
    <AnimatedModal title="Mark as resolved" onClose={onClose} size="max-w-lg">
      <Form onSubmit={handleSubmit}>
        <p className="mb-4 text-ink-600">{complaint.title}</p>
        <Field label="Resolution note" hint="The person who reported this will see your note.">
          <textarea className="input" rows="4" placeholder="Describe how the issue was resolved" value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <SubmitButton variant="success" status={status} busyLabel="Saving">Mark as resolved</SubmitButton>
        </div>
      </Form>
    </AnimatedModal>
  );
};

const ComplaintCard = ({ complaint, user, onStatus, onResolve, phaseOf, glowing }) => {
  const Icon = COMPLAINT_ICONS[complaint.category] || COMPLAINT_ICONS.Other;
  const { status } = complaint;
  const actionable = isStaff(user) && (status === 'Pending' || status === 'In Progress');
  const photos = (complaint.photos || []).filter((src) => /^(data:image\/|https?:\/\/)/.test(src));
  const statusButton = (next, label, busyLabel, variant) => (
    <Button size="sm" variant={variant} status={phaseOf(complaint._id, next)} busyLabel={busyLabel} onClick={() => onStatus(complaint._id, next)}>{label}</Button>
  );
  return (
    <article className="card relative p-5 sm:p-6">
      <Glow show={glowing} />
      <div className="relative flex gap-4">
        <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neel-50 text-xl text-neel-600 sm:flex">
          <Icon aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-xl font-semibold leading-snug">{complaint.title}</h2>
            <span className="mt-0.5 shrink-0"><StatusBadge status={status} /></span>
          </div>
          <p className="mt-1.5 max-w-[70ch] whitespace-pre-line text-ink-600">{complaint.description}</p>

          {photos.length > 0 && (
            <div className="mt-4 flex gap-3">
              {photos.map((src, index) => <img key={index} src={src} alt={`Attached to "${complaint.title}"`} loading="lazy" className="h-28 rounded-lg border border-ink-200 object-cover" />)}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-ink-500">
            <span className="text-ink-700">{complaint.category}</span>
            <PriorityLabel priority={complaint.priority} />
            {complaint.address && <span className="flex items-center gap-1.5"><LuMapPin aria-hidden="true" />{complaint.address}</span>}
            <span className="flex items-center gap-1.5"><LuCalendarDays aria-hidden="true" />{formatDate(complaint.createdAt)}</span>
            {isStaff(user) && complaint.userId?.name && <span className="flex items-center gap-1.5"><LuUser aria-hidden="true" />{complaint.userId.name}</span>}
          </div>

          <Slide show={status === 'Resolved' && Boolean(complaint.resolutionNote)}>
            <div className="mt-4 rounded-lg bg-dhaan-50 px-4 py-3">
              <p className="text-sm font-bold text-dhaan-700">How it was resolved</p>
              <p className="mt-0.5 text-ink-700">{complaint.resolutionNote}</p>
            </div>
          </Slide>

          <Slide show={actionable} className="-mx-1 -mb-1 px-1">
            <div className="mt-5 flex flex-wrap gap-2 border-t border-ink-100 pb-1 pt-4">
              {status === 'Pending' && statusButton('In Progress', 'Start work', 'Starting', 'primary')}
              {status === 'In Progress' && (
                <>
                  <Button size="sm" variant="success" onClick={() => onResolve(complaint)}>Mark as resolved</Button>
                  {statusButton('Pending', 'Move to pending', 'Moving', 'quiet')}
                </>
              )}
              {status === 'Pending' && user?.role === 'admin' && statusButton('Rejected', 'Reject', 'Rejecting', 'quiet-danger')}
            </div>
          </Slide>
        </div>
      </div>
    </article>
  );
};

const ComplaintSkeleton = () => (
  <SkeletonCards>
    <div className="flex gap-4">
      <Skeleton className="hidden h-11 w-11 shrink-0 rounded-xl sm:block" />
      <div className="flex-1">
        <div className="flex justify-between gap-4"><Skeleton className="h-6 w-2/5" /><Skeleton className="h-5 w-20" /></div>
        <Skeleton className="mt-3 h-5 w-3/4" />
        <Skeleton className="mt-5 h-4 w-3/5" />
        <div className="mt-5 border-t border-ink-100 pt-4"><Skeleton className="h-9 w-28 rounded-lg" /></div>
      </div>
    </div>
  </SkeletonCards>
);

const Complaints = () => {
  const { user } = useContext(AuthContext);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [resolving, setResolving] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');
  const { change, settle, glowing, phaseOf } = useComplaintActions(setComplaints);
  const intro = useFirstVisit('complaints');
  const resident = user?.role === 'villager';

  useEffect(() => { loadComplaints(); }, []);

  const loadComplaints = async () => {
    try {
      const { data } = await getComplaints();
      setComplaints(data);
      setFailed(false);
    } catch (error) {
      toast.error('Failed to load complaints');
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = (complaintId, newStatus) => change(complaintId, { status: newStatus }, {
    request: () => updateComplaint(complaintId, { status: newStatus }),
    success: 'Status updated successfully',
    failure: 'Failed to update status. Nothing was changed, please try again.',
    reload: loadComplaints,
  });

  const handleResolved = (complaintId, changes) => {
    settle(complaintId, changes);
    loadComplaints();
  };

  const term = searchTerm.toLowerCase();
  const filtered = complaints.filter((complaint) =>
    (complaint.title.toLowerCase().includes(term) || complaint.description.toLowerCase().includes(term))
    // A complaint that was just fixed stays long enough to be seen turning green
    && (filterStatus === 'All' || complaint.status === filterStatus || complaint._id === glowing)
    && (filterCategory === 'All' || complaint.category === filterCategory));
  const isFiltered = searchTerm || filterStatus !== 'All' || filterCategory !== 'All';
  const count = (status) => complaints.filter((complaint) => complaint.status === status).length;
  const reportButton = <Button onClick={() => setShowForm(true)}><LuPlus className="text-lg" />New complaint</Button>;

  return (
    <Page>
      <PageHeader
        title={resident ? 'Your complaints' : 'Complaints'}
        description={resident ? 'Report a problem and follow it until it is fixed.' : `Problems reported by residents${isAdmin(user) ? '' : ' that need work'}.`}
        action={resident && reportButton}
      />

      <StatRow
        loading={loading}
        intro={intro}
        items={[
          { label: 'Total', value: complaints.length },
          { label: 'Pending', value: count('Pending'), dot: 'bg-sarson-400' },
          { label: 'In progress', value: count('In Progress'), dot: 'bg-neel-500' },
          { label: 'Resolved', value: count('Resolved'), dot: 'bg-dhaan-500' },
        ]}
      />

      <Toolbar search={searchTerm} onSearch={setSearchTerm} placeholder="Search complaints">
        <FilterMenu
          label="Filter by status"
          value={filterStatus}
          onChange={setFilterStatus}
          options={[{ value: 'All', label: 'Any status' }, 'Pending', 'Assigned', 'In Progress', 'Resolved', 'Rejected']}
        />
        <FilterMenu
          label="Filter by category"
          value={filterCategory}
          onChange={setFilterCategory}
          options={[{ value: 'All', label: 'Any category' }, ...COMPLAINT_CATEGORIES]}
        />
      </Toolbar>

      <LoadSwap loading={loading} skeleton={<ComplaintSkeleton />}>
        {failed && !complaints.length ? <ErrorState what="complaints" onRetry={loadComplaints} /> : filtered.length ? (
          <AnimatedList items={filtered} className="space-y-4">
            {filtered.map((complaint, index) => (
              <AnimatedItem key={complaint._id} index={index}>
                <ComplaintCard
                  complaint={complaint}
                  user={user}
                  onStatus={handleStatusUpdate}
                  onResolve={setResolving}
                  phaseOf={phaseOf}
                  glowing={glowing === complaint._id}
                />
              </AnimatedItem>
            ))}
          </AnimatedList>
        ) : (
          <EmptyState art={isFiltered ? 'search' : 'complaints'} title={isFiltered ? 'No matching complaints' : 'No complaints yet'} action={!isFiltered && resident && reportButton}>
            {isFiltered ? 'Try a different search or clear the filters.' : resident ? 'When something in the village needs fixing, report it here.' : 'Complaints from residents will appear here.'}
          </EmptyState>
        )}
      </LoadSwap>

      <AnimatePresence>
        {showForm && <ComplaintForm key="form" onClose={() => setShowForm(false)} onCreated={loadComplaints} />}
        {resolving && <ResolveForm key="resolve" complaint={resolving} onClose={() => setResolving(null)} onResolved={handleResolved} />}
      </AnimatePresence>
    </Page>
  );
};

export default Complaints;
