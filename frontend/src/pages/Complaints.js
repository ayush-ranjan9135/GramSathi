import React, { useState, useEffect, useContext } from 'react';
import { toast } from 'react-toastify';
import { LuCalendarDays, LuImage, LuMapPin, LuMegaphone, LuPlus, LuUser } from 'react-icons/lu';
import { getComplaints, createComplaint, updateComplaint } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { EmptyState, Field, Modal, Page, PageHeader, PriorityLabel, Select, SkeletonList, StatRow, StatusBadge, SubmitButton, Toolbar } from '../components/ui';
import { COMPLAINT_CATEGORIES, COMPLAINT_ICONS } from '../components/categories';
import { formatDate, isAdmin, isStaff } from '../utils/format';

const EMPTY_FORM = { title: '', description: '', category: 'Water', priority: 'Medium', address: '', photo: '' };

const ComplaintForm = ({ onClose, onCreated }) => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const set = (field) => (e) => setFormData((current) => ({ ...current, [field]: e.target.value }));

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setFormData((current) => ({ ...current, photo: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { photo, ...complaint } = formData;
      // The API stores photos as a list
      await createComplaint({ ...complaint, photos: photo ? [photo] : [] });
      toast.success('Complaint submitted successfully');
      onCreated();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit complaint');
      setSaving(false);
    }
  };

  return (
    <Modal title="Report a problem" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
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
          <label className="flex cursor-pointer items-center gap-4 rounded-lg border border-dashed border-ink-300 p-3 transition focus-within:border-neel-500 focus-within:ring-4 focus-within:ring-neel-500/15 hover:border-neel-400 hover:bg-neel-50">
            {formData.photo
              ? <img src={formData.photo} alt="Selected" className="h-16 w-20 rounded-md object-cover" />
              : <span className="flex h-16 w-20 items-center justify-center rounded-md bg-ink-100 text-2xl text-ink-500"><LuImage aria-hidden="true" /></span>}
            <span className="font-semibold text-neel-600">{formData.photo ? 'Choose a different photo' : 'Add a photo'}</span>
            <input type="file" accept="image/*" className="sr-only" onChange={handlePhotoChange} />
          </label>
        </div>
        <div className="flex justify-end gap-3 pt-1">
          <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
          <SubmitButton busy={saving} busyLabel="Submitting">Submit complaint</SubmitButton>
        </div>
      </form>
    </Modal>
  );
};

const ResolveForm = ({ complaint, onClose, onResolve }) => {
  const [note, setNote] = useState('');
  const handleSubmit = (e) => {
    e.preventDefault();
    if (note.trim()) onResolve(complaint._id, note);
    else toast.error('Please enter resolution note');
  };
  return (
    <Modal title="Mark as resolved" onClose={onClose} size="max-w-lg">
      <form onSubmit={handleSubmit}>
        <p className="mb-4 text-ink-600">{complaint.title}</p>
        <Field label="Resolution note" hint="The person who reported this will see your note.">
          <textarea className="input" rows="4" placeholder="Describe how the issue was resolved" value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
          <button type="submit" className="btn btn-success">Mark as resolved</button>
        </div>
      </form>
    </Modal>
  );
};

const ComplaintCard = ({ complaint, user, onStatus, onResolve }) => {
  const Icon = COMPLAINT_ICONS[complaint.category] || COMPLAINT_ICONS.Other;
  const { status } = complaint;
  const actionable = isStaff(user) && (status === 'Pending' || status === 'In Progress');
  const photos = (complaint.photos || []).filter((src) => /^(data:image\/|https?:\/\/)/.test(src));
  return (
    <article className="card p-5 transition-shadow hover:shadow-lift sm:p-6">
      <div className="flex gap-4">
        <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neel-50 text-xl text-neel-600 sm:flex">
          <Icon aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <h2 className="text-xl font-semibold leading-snug">{complaint.title}</h2>
            <StatusBadge status={status} />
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

          {status === 'Resolved' && complaint.resolutionNote && (
            <div className="mt-4 rounded-lg bg-dhaan-50 px-4 py-3">
              <p className="text-sm font-bold text-dhaan-700">How it was resolved</p>
              <p className="mt-0.5 text-ink-700">{complaint.resolutionNote}</p>
            </div>
          )}

          {actionable && (
            <div className="mt-5 flex flex-wrap gap-2 border-t border-ink-100 pt-4">
              {status === 'Pending' && (
                <button type="button" onClick={() => onStatus(complaint._id, 'In Progress')} className="btn btn-sm btn-primary">Start work</button>
              )}
              {status === 'In Progress' && (
                <>
                  <button type="button" onClick={() => onResolve(complaint)} className="btn btn-sm btn-success">Mark as resolved</button>
                  <button type="button" onClick={() => onStatus(complaint._id, 'Pending')} className="btn btn-sm btn-quiet">Move to pending</button>
                </>
              )}
              {status === 'Pending' && user?.role === 'admin' && (
                <button type="button" onClick={() => onStatus(complaint._id, 'Rejected')} className="btn btn-sm btn-quiet-danger">Reject</button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

const Complaints = () => {
  const { user } = useContext(AuthContext);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [resolving, setResolving] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');
  const resident = user?.role === 'villager';

  useEffect(() => { loadComplaints(); }, []);

  const loadComplaints = async () => {
    try {
      const { data } = await getComplaints();
      setComplaints(data);
    } catch (error) {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (complaintId, newStatus) => {
    try {
      await updateComplaint(complaintId, { status: newStatus });
      toast.success('Status updated successfully');
      loadComplaints();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleResolutionUpdate = async (complaintId, resolutionNote) => {
    try {
      await updateComplaint(complaintId, { status: 'Resolved', resolutionNote });
      toast.success('Complaint resolved successfully');
      setResolving(null);
      loadComplaints();
    } catch (error) {
      toast.error('Failed to resolve complaint');
    }
  };

  const term = searchTerm.toLowerCase();
  const filtered = complaints.filter((complaint) =>
    (complaint.title.toLowerCase().includes(term) || complaint.description.toLowerCase().includes(term))
    && (filterStatus === 'All' || complaint.status === filterStatus)
    && (filterCategory === 'All' || complaint.category === filterCategory));
  const isFiltered = searchTerm || filterStatus !== 'All' || filterCategory !== 'All';
  const count = (status) => complaints.filter((complaint) => complaint.status === status).length;
  const reportButton = <button type="button" onClick={() => setShowForm(true)} className="btn btn-primary"><LuPlus className="text-lg" />New complaint</button>;

  return (
    <Page>
      <PageHeader
        title={resident ? 'Your complaints' : 'Complaints'}
        description={resident ? 'Report a problem and follow it until it is fixed.' : `Problems reported by residents${isAdmin(user) ? '' : ' that need work'}.`}
        action={resident && reportButton}
      />

      <StatRow
        loading={loading}
        items={[
          { label: 'Total', value: complaints.length },
          { label: 'Pending', value: count('Pending'), dot: 'bg-sarson-400' },
          { label: 'In progress', value: count('In Progress'), dot: 'bg-neel-500' },
          { label: 'Resolved', value: count('Resolved'), dot: 'bg-dhaan-500' },
        ]}
      />

      <Toolbar search={searchTerm} onSearch={setSearchTerm} placeholder="Search complaints">
        <Select
          aria-label="Filter by status"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          options={[{ value: 'All', label: 'Any status' }, 'Pending', 'Assigned', 'In Progress', 'Resolved', 'Rejected']}
        />
        <Select
          aria-label="Filter by category"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          options={[{ value: 'All', label: 'Any category' }, ...COMPLAINT_CATEGORIES]}
        />
      </Toolbar>

      {loading ? <SkeletonList /> : filtered.length ? (
        <div className="space-y-4">
          {filtered.map((complaint) => (
            <ComplaintCard key={complaint._id} complaint={complaint} user={user} onStatus={handleStatusUpdate} onResolve={setResolving} />
          ))}
        </div>
      ) : (
        <EmptyState icon={LuMegaphone} title={isFiltered ? 'No matching complaints' : 'No complaints yet'} action={!isFiltered && resident && reportButton}>
          {isFiltered ? 'Try a different search or clear the filters.' : resident ? 'When something in the village needs fixing, report it here.' : 'Complaints from residents will appear here.'}
        </EmptyState>
      )}

      {showForm && <ComplaintForm onClose={() => setShowForm(false)} onCreated={() => { setShowForm(false); loadComplaints(); }} />}
      {resolving && <ResolveForm complaint={resolving} onClose={() => setResolving(null)} onResolve={handleResolutionUpdate} />}
    </Page>
  );
};

export default Complaints;
