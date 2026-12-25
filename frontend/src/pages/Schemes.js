import React, { useState, useEffect, useContext } from 'react';
import { AnimatePresence } from 'motion/react';
import { toast } from 'react-toastify';
import { LuCheck, LuExternalLink, LuPlus, LuTrash2 } from 'react-icons/lu';
import { getSchemes, createScheme, deleteScheme } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Badge, Button, ConfirmDialog, EmptyState, ErrorState, Field, FilterMenu, AnimatedModal, Page, PageHeader, Select, Skeleton, SkeletonCards, SubmitButton, Toolbar } from '../components/ui';
import { AnimatedItem, AnimatedList, Form, LoadSwap, useSave } from '../motion';
import { isAdmin } from '../utils/format';

const EMPTY_FORM = { name: '', description: '', category: 'Pension', eligibility: '', documents: '', benefits: '', applyLink: '' };
const CATEGORIES = ['Pension', 'Housing', 'Education', 'Agriculture', 'Healthcare', 'Other'];

const SchemeForm = ({ onClose, onSaved }) => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const { status, run } = useSave();
  const bind = (field) => ({ value: formData[field], onChange: (e) => setFormData({ ...formData, [field]: e.target.value }) });

  const handleSubmit = () => run(() => createScheme(formData), {
    success: 'Scheme added successfully',
    failure: 'Failed to add scheme',
    saved: onSaved,
    after: onClose,
  });

  return (
    <AnimatedModal title="Add scheme" onClose={onClose} size="max-w-2xl">
      <Form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-[1fr_200px]">
          <Field label="Scheme name"><input type="text" className="input" required {...bind('name')} /></Field>
          <Field label="Category"><Select options={CATEGORIES} {...bind('category')} /></Field>
        </div>
        <Field label="Description"><textarea className="input" rows="2" required {...bind('description')} /></Field>
        <Field label="Who can apply" hint="One condition per line"><textarea className="input" rows="3" required {...bind('eligibility')} /></Field>
        <Field label="Documents needed" hint="One document per line"><textarea className="input" rows="3" required {...bind('documents')} /></Field>
        <Field label="Benefits" hint="One benefit per line"><textarea className="input" rows="3" required {...bind('benefits')} /></Field>
        <Field label="Application link (optional)"><input type="url" className="input" placeholder="https://" {...bind('applyLink')} /></Field>
        <div className="flex justify-end gap-3 pt-1">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <SubmitButton status={status} busyLabel="Adding">Add scheme</SubmitButton>
        </div>
      </Form>
    </AnimatedModal>
  );
};

const Checklist = ({ title, text }) => (
  <div>
    <h3 className="font-sans text-sm font-bold text-ink-900">{title}</h3>
    <ul className="mt-2 space-y-1.5">
      {text.split('\n').filter((line) => line.trim()).map((line, index) => (
        <li key={index} className="flex gap-2.5 text-[15px] text-ink-600">
          <LuCheck className="mt-1 shrink-0 text-dhaan-500" aria-hidden="true" />{line}
        </li>
      ))}
    </ul>
  </div>
);

const SchemeSkeleton = () => (
  <SkeletonCards className="space-y-5">
    <Skeleton className="h-7 w-2/5" />
    <Skeleton className="mt-3 h-5 w-3/5" />
    <div className="mt-6 grid gap-6 border-t border-ink-100 pt-6 md:grid-cols-3">
      {[1, 2, 3].map((n) => (
        <div key={n}><Skeleton className="h-4 w-28" /><Skeleton className="mt-3 h-4 w-4/5" /><Skeleton className="mt-2.5 h-4 w-3/5" /></div>
      ))}
    </div>
    <Skeleton className="mt-6 h-[42px] w-64 rounded-lg" />
  </SkeletonCards>
);

const Schemes = () => {
  const { user } = useContext(AuthContext);
  const admin = isAdmin(user);
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  useEffect(() => { loadSchemes(); }, []);

  const loadSchemes = async () => {
    try {
      const { data } = await getSchemes();
      setSchemes(data);
      setFailed(false);
    } catch (error) {
      toast.error('Failed to load schemes');
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const { _id } = deleting;
    setDeleting(null);
    try {
      await deleteScheme(_id);
      toast.success('Scheme deleted successfully');
      loadSchemes();
    } catch (error) {
      toast.error('Failed to delete scheme');
    }
  };

  const term = searchTerm.toLowerCase();
  const filtered = schemes.filter((scheme) =>
    (scheme.name.toLowerCase().includes(term) || scheme.description.toLowerCase().includes(term))
    && (filterCategory === 'All' || scheme.category === filterCategory));
  const isFiltered = searchTerm || filterCategory !== 'All';
  const count = (category) => schemes.filter((scheme) => scheme.category === category).length;
  const addButton = admin && <Button onClick={() => setShowForm(true)}><LuPlus className="text-lg" />Add scheme</Button>;

  return (
    <Page>
      <PageHeader title="Welfare schemes" description="Check who can apply, which documents you need, and where to apply." action={addButton} />

      <Toolbar search={searchTerm} onSearch={setSearchTerm} placeholder="Search schemes">
        <FilterMenu
          label="Filter by category"
          value={filterCategory}
          onChange={setFilterCategory}
          options={[{ value: 'All', label: `All schemes (${schemes.length})` }, ...CATEGORIES.map((value) => ({ value, label: `${value} (${count(value)})` }))]}
        />
      </Toolbar>

      <LoadSwap loading={loading} skeleton={<SchemeSkeleton />}>
        {failed && !schemes.length ? <ErrorState what="schemes" onRetry={loadSchemes} /> : filtered.length ? (
          <AnimatedList items={filtered} className="space-y-5">
            {filtered.map((scheme, index) => (
              <AnimatedItem as="article" key={scheme._id} index={index} className="card p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <h2 className="text-2xl font-semibold leading-tight">{scheme.name}</h2>
                      <Badge tone="neel">{scheme.category}</Badge>
                    </div>
                    <p className="mt-2 max-w-[70ch] text-ink-600">{scheme.description}</p>
                  </div>
                  {admin && (
                    <button type="button" onClick={() => setDeleting(scheme)} className="icon-btn -mr-2 -mt-1 hover:!bg-laal-50 hover:!text-laal-600" aria-label={`Delete ${scheme.name}`}>
                      <LuTrash2 className="text-lg" />
                    </button>
                  )}
                </div>
                <div className="mt-6 grid gap-6 border-t border-ink-100 pt-6 md:grid-cols-3">
                  <Checklist title="Who can apply" text={scheme.eligibility} />
                  <Checklist title="Documents needed" text={scheme.documents} />
                  <Checklist title="Benefits" text={scheme.benefits} />
                </div>
                {scheme.applyLink && (
                  <Button as="a" href={scheme.applyLink} target="_blank" rel="noopener noreferrer" className="mt-6">
                    Apply on the scheme website <LuExternalLink aria-hidden="true" />
                  </Button>
                )}
              </AnimatedItem>
            ))}
          </AnimatedList>
        ) : (
          <EmptyState art={isFiltered ? 'search' : 'schemes'} title={isFiltered ? 'No matching schemes' : 'No schemes yet'} action={!isFiltered && addButton}>
            {isFiltered ? 'Try a different search or category.' : 'Government welfare schemes will be listed here once they are added.'}
          </EmptyState>
        )}
      </LoadSwap>

      <AnimatePresence>
        {showForm && <SchemeForm key="form" onClose={() => setShowForm(false)} onSaved={loadSchemes} />}
        {deleting && (
          <ConfirmDialog key="delete" title="Delete this scheme?" confirmLabel="Delete scheme" onConfirm={handleDelete} onCancel={() => setDeleting(null)}>
            "{deleting.name}" will be removed for everyone. This can't be undone.
          </ConfirmDialog>
        )}
      </AnimatePresence>
    </Page>
  );
};

export default Schemes;
