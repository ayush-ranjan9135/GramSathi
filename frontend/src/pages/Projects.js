import React, { useState, useEffect, useContext } from 'react';
import { AnimatePresence } from 'motion/react';
import { toast } from 'react-toastify';
import { LuPencil, LuPhone, LuPlus } from 'react-icons/lu';
import { getProjects, createProject, updateProject } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Button, EmptyState, ErrorState, Field, AnimatedModal, Page, PageHeader, Progress, Select, Skeleton, SkeletonCards, StatusBadge, SubmitButton } from '../components/ui';
import { AnimatedItem, AnimatedList, CountUp, Form, LoadSwap, useSave } from '../motion';
import { formatDate, isAdmin, rupees } from '../utils/format';

const EMPTY_FORM = {
  name: '', description: '', category: 'Road', budget: '', spent: 0,
  startDate: '', endDate: '', status: 'Planned', progress: 0,
  contractorName: '', contractorContact: '',
};
const BAR_TONE = { Completed: 'bg-dhaan-500', Delayed: 'bg-laal-500' };

const toForm = (project) => ({
  name: project.name,
  description: project.description,
  category: project.category,
  budget: project.budget,
  spent: project.spent,
  startDate: project.startDate.split('T')[0],
  endDate: project.endDate.split('T')[0],
  status: project.status,
  progress: project.progress,
  contractorName: project.contractorName || '',
  contractorContact: project.contractorContact || '',
});

const ProjectForm = ({ project, onClose, onSaved }) => {
  const [formData, setFormData] = useState(project ? toForm(project) : EMPTY_FORM);
  const { status, run } = useSave();
  const bind = (field) => ({ value: formData[field], onChange: (e) => setFormData({ ...formData, [field]: e.target.value }) });

  const handleSubmit = () => run(() => (project ? updateProject(project._id, formData) : createProject(formData)), {
    success: project ? 'Project updated successfully' : 'Project created successfully',
    failure: 'Failed to save project',
    saved: onSaved,
    after: onClose,
  });

  return (
    <AnimatedModal title={project ? 'Update project' : 'New project'} onClose={onClose} size="max-w-2xl">
      <Form onSubmit={handleSubmit}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Project name" className="sm:col-span-2"><input type="text" className="input" required {...bind('name')} /></Field>
          <Field label="Description" className="sm:col-span-2"><textarea className="input" rows="3" required {...bind('description')} /></Field>
          <Field label="Category"><Select options={['Road', 'Drainage', 'Building', 'Water Supply', 'Electricity', 'Other']} {...bind('category')} /></Field>
          <Field label="Status"><Select options={['Planned', 'Ongoing', 'Completed', 'Delayed']} {...bind('status')} /></Field>
          <Field label="Budget (₹)"><input type="number" min="0" className="input" required {...bind('budget')} /></Field>
          <Field label="Spent so far (₹)"><input type="number" min="0" className="input" {...bind('spent')} /></Field>
          <Field label="Start date"><input type="date" className="input" required {...bind('startDate')} /></Field>
          <Field label="End date"><input type="date" className="input" required {...bind('endDate')} /></Field>
          <Field label="Contractor name (optional)"><input type="text" className="input" {...bind('contractorName')} /></Field>
          <Field label="Contractor phone (optional)"><input type="tel" className="input" {...bind('contractorContact')} /></Field>
          <Field label={`Progress: ${formData.progress || 0}%`} className="sm:col-span-2">
            <input type="range" min="0" max="100" className="w-full accent-neel-600" {...bind('progress')} />
          </Field>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <SubmitButton status={status} busyLabel="Saving">{project ? 'Save changes' : 'Create project'}</SubmitButton>
        </div>
      </Form>
    </AnimatedModal>
  );
};

const ProjectCard = ({ project, onEdit, intro }) => {
  const overBudget = project.spent > project.budget;
  return (
    <article className="card flex h-full flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold leading-snug">{project.name}</h2>
          <p className="mt-0.5 text-[13px] font-medium text-ink-500">{project.category}</p>
        </div>
        <StatusBadge status={project.status} />
      </div>
      <p className="mt-3 text-ink-600">{project.description}</p>

      <div className="mt-auto pt-5">
        <div className="mb-2 flex items-baseline justify-between">
          <span className="text-sm font-medium text-ink-500">Work done</span>
          <span className="font-display text-2xl font-bold leading-none"><CountUp value={project.progress} format={(value) => `${value}%`} play={intro} /></span>
        </div>
        <Progress value={project.progress} tone={BAR_TONE[project.status]} play={intro} label={`${project.name} progress`} />
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-ink-100 pt-5 text-sm">
        <div><dt className="text-ink-500">Budget</dt><dd className="mt-0.5 text-base font-bold">{rupees(project.budget)}</dd></div>
        <div>
          <dt className="text-ink-500">Spent{overBudget && ' (over budget)'}</dt>
          <dd className={`mt-0.5 text-base font-bold ${overBudget ? 'text-laal-600' : ''}`}>{rupees(project.spent)}</dd>
        </div>
        <div><dt className="text-ink-500">Started</dt><dd className="mt-0.5 font-semibold">{formatDate(project.startDate)}</dd></div>
        <div><dt className="text-ink-500">Due</dt><dd className="mt-0.5 font-semibold">{formatDate(project.endDate)}</dd></div>
      </dl>

      {(project.contractorName || onEdit) && (
        <div className="mt-5 flex items-center justify-between gap-4 border-t border-ink-100 pt-4 text-sm">
          <div>
            {project.contractorName && (
              <>
                <p className="font-semibold">{project.contractorName}</p>
                {project.contractorContact && (
                  <a href={`tel:${project.contractorContact}`} className="mt-0.5 inline-flex items-center gap-1.5 rounded-sm text-ink-500 transition-colors duration-hover hover:text-neel-600 active:text-neel-800"><LuPhone aria-hidden="true" />{project.contractorContact}</a>
                )}
              </>
            )}
          </div>
          {onEdit && <Button variant="secondary" size="sm" onClick={() => onEdit(project)} aria-label={`Update ${project.name}`}><LuPencil />Update</Button>}
        </div>
      )}
    </article>
  );
};

const ProjectSkeleton = () => (
  <SkeletonCards count={4} className="grid gap-5 md:grid-cols-2">
    <div className="flex justify-between"><Skeleton className="h-6 w-1/2" /><Skeleton className="h-6 w-20" /></div>
    <Skeleton className="mt-2 h-4 w-20" />
    <Skeleton className="mt-4 h-5 w-4/5" />
    <Skeleton className="mt-8 h-2 rounded-full" />
    <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-ink-100 pt-5">
      {[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-10 w-28" />)}
    </div>
    <div className="mt-5 flex justify-between border-t border-ink-100 pt-4"><Skeleton className="h-9 w-32" /><Skeleton className="h-9 w-24" /></div>
  </SkeletonCards>
);

const Projects = () => {
  const { user } = useContext(AuthContext);
  const admin = isAdmin(user);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  // null: closed, 'new': creating, otherwise the project being edited
  const [editing, setEditing] = useState(null);

  useEffect(() => { loadProjects(); }, []);

  const loadProjects = async () => {
    try {
      const { data } = await getProjects();
      setProjects(data);
      setFailed(false);
    } catch (error) {
      toast.error('Failed to load projects');
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const createButton = admin && <Button onClick={() => setEditing('new')}><LuPlus className="text-lg" />New project</Button>;

  return (
    <Page>
      <PageHeader title="Projects" description="Development work in the village, with budgets and progress." action={createButton} />

      <LoadSwap loading={loading} skeleton={<ProjectSkeleton />}>
        {failed && !projects.length ? <ErrorState what="projects" onRetry={loadProjects} /> : projects.length ? (
          <AnimatedList items={projects} className="grid gap-5 md:grid-cols-2">
            {projects.map((project, index) => (
              <AnimatedItem key={project._id} index={index}><ProjectCard project={project} intro={index < 8} onEdit={admin ? setEditing : null} /></AnimatedItem>
            ))}
          </AnimatedList>
        ) : (
          <EmptyState art="projects" title="No projects yet" action={createButton}>
            {admin ? 'Add the first development project to start tracking its budget and progress.' : 'Development projects will appear here once they are added.'}
          </EmptyState>
        )}
      </LoadSwap>

      <AnimatePresence>
        {editing && (
          <ProjectForm
            key="form"
            project={editing === 'new' ? null : editing}
            onClose={() => setEditing(null)}
            onSaved={loadProjects}
          />
        )}
      </AnimatePresence>
    </Page>
  );
};

export default Projects;
