import React, { useState, useEffect, useContext } from 'react';
import { toast } from 'react-toastify';
import { LuHardHat, LuPencil, LuPhone, LuPlus } from 'react-icons/lu';
import { getProjects, createProject, updateProject } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { EmptyState, Field, Modal, Page, PageHeader, Progress, Select, SkeletonList, StatusBadge, SubmitButton } from '../components/ui';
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
  const [saving, setSaving] = useState(false);
  const bind = (field) => ({ value: formData[field], onChange: (e) => setFormData({ ...formData, [field]: e.target.value }) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (project) await updateProject(project._id, formData);
      else await createProject(formData);
      toast.success(project ? 'Project updated successfully' : 'Project created successfully');
      onSaved();
    } catch (error) {
      toast.error('Failed to save project');
      setSaving(false);
    }
  };

  return (
    <Modal title={project ? 'Update project' : 'New project'} onClose={onClose} size="max-w-2xl">
      <form onSubmit={handleSubmit}>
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
          <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
          <SubmitButton busy={saving} busyLabel="Saving">{project ? 'Save changes' : 'Create project'}</SubmitButton>
        </div>
      </form>
    </Modal>
  );
};

const ProjectCard = ({ project, onEdit }) => {
  const overBudget = project.spent > project.budget;
  return (
    <article className="card flex flex-col p-5 transition-shadow hover:shadow-lift sm:p-6">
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
          <span className="font-display text-2xl font-bold leading-none">{project.progress}%</span>
        </div>
        <Progress value={project.progress} tone={BAR_TONE[project.status]} label={`${project.name} progress`} />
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
                  <a href={`tel:${project.contractorContact}`} className="mt-0.5 inline-flex items-center gap-1.5 text-ink-500 hover:text-neel-600"><LuPhone aria-hidden="true" />{project.contractorContact}</a>
                )}
              </>
            )}
          </div>
          {onEdit && <button type="button" onClick={() => onEdit(project)} className="btn btn-sm btn-secondary" aria-label={`Update ${project.name}`}><LuPencil />Update</button>}
        </div>
      )}
    </article>
  );
};

const Projects = () => {
  const { user } = useContext(AuthContext);
  const admin = isAdmin(user);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  // null: closed, 'new': creating, otherwise the project being edited
  const [editing, setEditing] = useState(null);

  useEffect(() => { loadProjects(); }, []);

  const loadProjects = async () => {
    try {
      const { data } = await getProjects();
      setProjects(data);
    } catch (error) {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const createButton = admin && <button type="button" onClick={() => setEditing('new')} className="btn btn-primary"><LuPlus className="text-lg" />New project</button>;

  return (
    <Page>
      <PageHeader title="Projects" description="Development work in the village, with budgets and progress." action={createButton} />

      {loading ? <SkeletonList count={4} className="grid gap-5 md:grid-cols-2" /> : projects.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((project) => <ProjectCard key={project._id} project={project} onEdit={admin ? setEditing : null} />)}
        </div>
      ) : (
        <EmptyState icon={LuHardHat} title="No projects yet" action={createButton}>
          {admin ? 'Add the first development project to start tracking its budget and progress.' : 'Development projects will appear here once they are added.'}
        </EmptyState>
      )}

      {editing && (
        <ProjectForm
          project={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); loadProjects(); }}
        />
      )}
    </Page>
  );
};

export default Projects;
