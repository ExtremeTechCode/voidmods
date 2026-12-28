import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Check,
  Download,
  Pencil,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  PROJECT_CATEGORIES,
  createExperienceFromInput,
  createProjectFromInput,
  parseStoredPortfolio,
  serializePortfolioExport,
  updateProjectInList,
  validateExperienceInput,
  validateProjectInput,
  type ExperienceFormInput,
} from '../utils/portfolioLogic';
import type {
  CustomProjectInput,
  PortfolioData,
  ProjectCategory,
  ProjectItem,
} from '../types/portfolio';

interface CustomizeModalProps {
  open: boolean;
  data: PortfolioData;
  onSaveData: (next: PortfolioData) => void;
  onResetDefaults: () => void;
  onClose: () => void;
}

const EMPTY_PROJECT_FORM: CustomProjectInput = {
  title: '',
  category: 'Web Apps',
  year: '2026',
  role: 'Creator & Engineer',
  summary: '',
  description: '',
  stackText: 'React, TypeScript',
  repoUrl: '',
  liveUrl: '',
  featured: true,
};

const EMPTY_EXPERIENCE_FORM: ExperienceFormInput = {
  period: '',
  role: '',
  company: '',
  location: '',
  summary: '',
};

type EditorTab = 'profile' | 'projects' | 'experience';

export function CustomizeModal({
  open,
  data,
  onSaveData,
  onResetDefaults,
  onClose,
}: CustomizeModalProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('profile');

  // Profile state
  const [name, setName] = useState(data.profile.name);
  const [kicker, setKicker] = useState(data.profile.kicker);
  const [headline, setHeadline] = useState(data.profile.headline);
  const [lead, setLead] = useState(data.profile.lead);
  const [email, setEmail] = useState(data.profile.email);
  const [location, setLocation] = useState(data.profile.location);
  const [availability, setAvailability] = useState(data.profile.availability);
  const [githubUrl, setGithubUrl] = useState(data.profile.githubUrl);
  const [linkedinUrl, setLinkedinUrl] = useState(data.profile.linkedinUrl);
  const [siteUrl, setSiteUrl] = useState(data.profile.siteUrl);
  const [aboutText, setAboutText] = useState(data.profile.aboutParagraphs.join('\n\n'));
  const [profileSaved, setProfileSaved] = useState(false);

  // Project state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState<CustomProjectInput>(EMPTY_PROJECT_FORM);
  const [projectErrors, setProjectErrors] = useState<Record<string, string>>({});
  const [projectNotice, setProjectNotice] = useState<string | null>(null);

  // Experience state
  const [expForm, setExpForm] = useState<ExperienceFormInput>(EMPTY_EXPERIENCE_FORM);
  const [expErrors, setExpErrors] = useState<Record<string, string>>({});
  const [expNotice, setExpNotice] = useState<string | null>(null);

  // Import state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    setName(data.profile.name);
    setKicker(data.profile.kicker);
    setHeadline(data.profile.headline);
    setLead(data.profile.lead);
    setEmail(data.profile.email);
    setLocation(data.profile.location);
    setAvailability(data.profile.availability);
    setGithubUrl(data.profile.githubUrl);
    setLinkedinUrl(data.profile.linkedinUrl);
    setSiteUrl(data.profile.siteUrl);
    setAboutText(data.profile.aboutParagraphs.join('\n\n'));
    setProfileSaved(false);
    setEditingProjectId(null);
    setProjectForm(EMPTY_PROJECT_FORM);
    setProjectErrors({});
    setProjectNotice(null);
    setExpForm(EMPTY_EXPERIENCE_FORM);
    setExpErrors({});
    setExpNotice(null);
    setImportNotice(null);
    setImportError(null);
  }, [open, data.profile]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const handleProfileSave = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !headline.trim()) {
      return;
    }
    const paragraphs = aboutText
      .split(/\n{2,}/)
      .map((line) => line.trim())
      .filter(Boolean);

    onSaveData({
      ...data,
      profile: {
        ...data.profile,
        name: name.trim(),
        kicker: kicker.trim(),
        headline: headline.trim(),
        lead: lead.trim(),
        email: email.trim(),
        location: location.trim(),
        availability: availability.trim() || data.profile.availability,
        githubUrl: githubUrl.trim(),
        linkedinUrl: linkedinUrl.trim(),
        siteUrl: siteUrl.trim() || data.profile.siteUrl,
        aboutParagraphs: paragraphs.length > 0 ? paragraphs : data.profile.aboutParagraphs,
      },
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2200);
  };

  const handleStartEditProject = (project: ProjectItem) => {
    setEditingProjectId(project.id);
    setProjectForm({
      title: project.title,
      category: project.category,
      year: String(project.year),
      role: project.role,
      summary: project.summary,
      description: project.description,
      stackText: project.stack.join(', '),
      repoUrl: project.repoUrl,
      liveUrl: project.liveUrl,
      featured: project.featured,
    });
    setProjectErrors({});
    setProjectNotice(null);
  };

  const handleCancelEditProject = () => {
    setEditingProjectId(null);
    setProjectForm(EMPTY_PROJECT_FORM);
    setProjectErrors({});
  };

  const handleSubmitProject = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateProjectInput(projectForm);
    setProjectErrors(validation.errors);
    if (!validation.isValid) {
      return;
    }

    if (editingProjectId) {
      const updated = updateProjectInList(data.projects, editingProjectId, projectForm);
      onSaveData({ ...data, projects: updated });
      setProjectNotice(`Updated "${projectForm.title.trim()}".`);
      setEditingProjectId(null);
      setProjectForm(EMPTY_PROJECT_FORM);
      setProjectErrors({});
      return;
    }

    const newProject = createProjectFromInput(
      projectForm,
      data.projects.map((p) => p.id)
    );
    onSaveData({
      ...data,
      projects: [newProject, ...data.projects],
    });
    setProjectNotice(`Added "${newProject.title}" to your portfolio grid.`);
    setProjectForm(EMPTY_PROJECT_FORM);
    setProjectErrors({});
  };

  const handleDeleteProject = (id: string) => {
    if (data.projects.length <= 1) {
      return;
    }
    if (editingProjectId === id) {
      handleCancelEditProject();
    }
    onSaveData({
      ...data,
      projects: data.projects.filter((item) => item.id !== id),
    });
  };

  const handleAddExperience = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateExperienceInput(expForm);
    setExpErrors(validation.errors);
    if (!validation.isValid) {
      return;
    }
    const created = createExperienceFromInput(
      expForm,
      data.experience.map((item) => item.id)
    );
    onSaveData({
      ...data,
      experience: [created, ...data.experience],
    });
    setExpNotice(`Added "${created.role} at ${created.company}".`);
    setExpForm(EMPTY_EXPERIENCE_FORM);
    setExpErrors({});
  };

  const handleDeleteExperience = (id: string) => {
    if (data.experience.length <= 1) {
      return;
    }
    onSaveData({
      ...data,
      experience: data.experience.filter((item) => item.id !== id),
    });
  };

  const handleExportJson = () => {
    const content = serializePortfolioExport(data);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'portfolio-data.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setImportError(null);
    setImportNotice(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? '');
        const parsedRaw = JSON.parse(text);
        if (!parsedRaw || typeof parsedRaw !== 'object' || !parsedRaw.profile || !Array.isArray(parsedRaw.projects)) {
          setImportError('Invalid file format. Expected an exported portfolio JSON file.');
          return;
        }
        const merged = parseStoredPortfolio(text, data);
        onSaveData(merged);
        setName(merged.profile.name);
        setKicker(merged.profile.kicker);
        setHeadline(merged.profile.headline);
        setLead(merged.profile.lead);
        setEmail(merged.profile.email);
        setLocation(merged.profile.location);
        setAvailability(merged.profile.availability);
        setGithubUrl(merged.profile.githubUrl);
        setLinkedinUrl(merged.profile.linkedinUrl);
        setSiteUrl(merged.profile.siteUrl);
        setAboutText(merged.profile.aboutParagraphs.join('\n\n'));
        setImportNotice('Imported portfolio JSON successfully.');
      } catch {
        setImportError('Could not read JSON file. Please choose a valid export.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/60 p-4 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] px-6 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="customize-modal-title" className="text-base font-semibold text-[#111111]">
              Customize Portfolio
            </h2>
            <div className="flex items-center gap-1 rounded-lg bg-[#F4F4F5] p-1">
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'profile'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#52525B] hover:text-[#111111]'
                }`}
              >
                Profile
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('projects')}
                className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'projects'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#52525B] hover:text-[#111111]'
                }`}
              >
                Projects ({data.projects.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('experience')}
                className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'experience'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#52525B] hover:text-[#111111]'
                }`}
              >
                Experience ({data.experience.length})
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customize panel"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#111111] transition-colors hover:bg-[#F4F4F5]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6 sm:px-8">
          {importNotice && (
            <p className="mb-5 rounded-lg border border-[#2563EB]/25 bg-[#2563EB]/5 px-4 py-2.5 text-sm text-[#1E40AF]">
              {importNotice}
            </p>
          )}
          {importError && (
            <p className="mb-5 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-2.5 text-sm text-[#B91C1C]">
              {importError}
            </p>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSave} className="space-y-5">
              <p className="text-sm text-[#52525B]">
                Changes save automatically to your browser storage. Export JSON
                to commit updates permanently to your GitHub Pages repository.
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-name" className="block text-xs font-medium text-[#3F3F46]">
                    Full name
                  </label>
                  <input
                    id="edit-name"
                    type="text"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
                <div>
                  <label htmlFor="edit-email" className="block text-xs font-medium text-[#3F3F46]">
                    Email address
                  </label>
                  <input
                    id="edit-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-kicker" className="block text-xs font-medium text-[#3F3F46]">
                    Role &amp; discipline line
                  </label>
                  <input
                    id="edit-kicker"
                    type="text"
                    value={kicker}
                    onChange={(event) => setKicker(event.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
                <div>
                  <label htmlFor="edit-location" className="block text-xs font-medium text-[#3F3F46]">
                    Location
                  </label>
                  <input
                    id="edit-location"
                    type="text"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-availability" className="block text-xs font-medium text-[#3F3F46]">
                  Availability status line
                </label>
                <input
                  id="edit-availability"
                  type="text"
                  value={availability}
                  onChange={(event) => setAvailability(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              <div>
                <label htmlFor="edit-headline" className="block text-xs font-medium text-[#3F3F46]">
                  Hero headline
                </label>
                <input
                  id="edit-headline"
                  type="text"
                  required
                  value={headline}
                  onChange={(event) => setHeadline(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              <div>
                <label htmlFor="edit-lead" className="block text-xs font-medium text-[#3F3F46]">
                  Hero intro summary
                </label>
                <textarea
                  id="edit-lead"
                  rows={3}
                  value={lead}
                  onChange={(event) => setLead(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              <div>
                <label htmlFor="edit-about" className="block text-xs font-medium text-[#3F3F46]">
                  About paragraphs (separate with a blank line)
                </label>
                <textarea
                  id="edit-about"
                  rows={4}
                  value={aboutText}
                  onChange={(event) => setAboutText(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-github" className="block text-xs font-medium text-[#3F3F46]">
                    GitHub URL
                  </label>
                  <input
                    id="edit-github"
                    type="url"
                    value={githubUrl}
                    onChange={(event) => setGithubUrl(event.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
                <div>
                  <label htmlFor="edit-linkedin" className="block text-xs font-medium text-[#3F3F46]">
                    LinkedIn URL
                  </label>
                  <input
                    id="edit-linkedin"
                    type="url"
                    value={linkedinUrl}
                    onChange={(event) => setLinkedinUrl(event.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-site-url" className="block text-xs font-medium text-[#3F3F46]">
                  Website or custom domain URL
                </label>
                <input
                  id="edit-site-url"
                  type="url"
                  value={siteUrl}
                  onChange={(event) => setSiteUrl(event.target.value)}
                  placeholder="https://voidstash.com"
                  className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 font-mono text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#111111] px-5 py-2 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#2563EB]"
                >
                  {profileSaved ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Saved
                    </>
                  ) : (
                    'Save Profile'
                  )}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-8">
              <form onSubmit={handleSubmitProject} noValidate className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-sm font-semibold text-[#111111]">
                    {editingProjectId ? 'Edit project' : 'Add a new project'}
                  </h3>
                  {editingProjectId && (
                    <button
                      type="button"
                      onClick={handleCancelEditProject}
                      className="text-xs font-medium text-[#52525B] hover:text-[#111111] hover:underline underline-offset-4"
                    >
                      Cancel edit
                    </button>
                  )}
                </div>

                {projectNotice && (
                  <p className="rounded-lg border border-[#2563EB]/25 bg-[#2563EB]/5 px-4 py-2.5 text-sm text-[#1E40AF]">
                    {projectNotice}
                  </p>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="proj-title" className="block text-xs font-medium text-[#3F3F46]">
                      Project title
                    </label>
                    <input
                      id="proj-title"
                      type="text"
                      value={projectForm.title}
                      onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                      placeholder="e.g. Harbor Notes"
                      className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                    {projectErrors.title && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{projectErrors.title}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="proj-cat" className="block text-xs font-medium text-[#3F3F46]">
                        Category
                      </label>
                      <select
                        id="proj-cat"
                        value={projectForm.category}
                        onChange={(e) =>
                          setProjectForm({
                            ...projectForm,
                            category: e.target.value as ProjectCategory,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                      >
                        {PROJECT_CATEGORIES.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="proj-year" className="block text-xs font-medium text-[#3F3F46]">
                        Year
                      </label>
                      <input
                        id="proj-year"
                        type="number"
                        value={projectForm.year}
                        onChange={(e) => setProjectForm({ ...projectForm, year: e.target.value })}
                        className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 font-mono text-sm tabular-nums text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                      {projectErrors.year && (
                        <p className="mt-1 text-xs text-[#B91C1C]">{projectErrors.year}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="proj-role" className="block text-xs font-medium text-[#3F3F46]">
                      Your role
                    </label>
                    <input
                      id="proj-role"
                      type="text"
                      value={projectForm.role}
                      onChange={(e) => setProjectForm({ ...projectForm, role: e.target.value })}
                      className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                    {projectErrors.role && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{projectErrors.role}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="proj-stack" className="block text-xs font-medium text-[#3F3F46]">
                      Stack (comma-separated)
                    </label>
                    <input
                      id="proj-stack"
                      type="text"
                      value={projectForm.stackText}
                      onChange={(e) => setProjectForm({ ...projectForm, stackText: e.target.value })}
                      placeholder="React, TypeScript, Vite"
                      className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="proj-summary" className="block text-xs font-medium text-[#3F3F46]">
                    Short summary
                  </label>
                  <textarea
                    id="proj-summary"
                    rows={2}
                    value={projectForm.summary}
                    onChange={(e) => setProjectForm({ ...projectForm, summary: e.target.value })}
                    placeholder="Concise description shown on the project card."
                    className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                  {projectErrors.summary && (
                    <p className="mt-1 text-xs text-[#B91C1C]">{projectErrors.summary}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="proj-desc" className="block text-xs font-medium text-[#3F3F46]">
                    Full overview (optional)
                  </label>
                  <textarea
                    id="proj-desc"
                    rows={3}
                    value={projectForm.description}
                    onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                    placeholder="Shown inside the case-study modal."
                    className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="proj-repo" className="block text-xs font-medium text-[#3F3F46]">
                      Repository URL (optional)
                    </label>
                    <input
                      id="proj-repo"
                      type="url"
                      value={projectForm.repoUrl}
                      onChange={(e) => setProjectForm({ ...projectForm, repoUrl: e.target.value })}
                      placeholder="https://github.com/..."
                      className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                    {projectErrors.repoUrl && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{projectErrors.repoUrl}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="proj-live" className="block text-xs font-medium text-[#3F3F46]">
                      Live URL (optional)
                    </label>
                    <input
                      id="proj-live"
                      type="url"
                      value={projectForm.liveUrl}
                      onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })}
                      placeholder="https://..."
                      className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                    {projectErrors.liveUrl && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{projectErrors.liveUrl}</p>
                    )}
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-sm text-[#3F3F46]">
                  <input
                    type="checkbox"
                    checked={projectForm.featured}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, featured: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-[#D4D4D8] accent-[#2563EB]"
                  />
                  Mark as featured in default sort order
                </label>

                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center rounded-lg bg-[#111111] px-5 py-2 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#2563EB]"
                >
                  {editingProjectId ? 'Save Changes' : 'Add Project'}
                </button>
              </form>

              <div className="border-t border-[#E4E4E7] pt-6">
                <h3 className="text-sm font-semibold text-[#111111]">
                  Current projects
                </h3>
                <ul className="mt-3 divide-y divide-[#E4E4E7]">
                  {data.projects.map((project) => (
                    <li
                      key={project.id}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#111111]">
                          {project.title}
                        </p>
                        <p className="text-xs text-[#52525B] font-mono tabular-nums">
                          {project.category} · {project.year}
                          {project.featured ? ' · Featured' : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEditProject(project)}
                          aria-label={`Edit ${project.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#111111]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(project.id)}
                          disabled={data.projects.length <= 1}
                          aria-label={`Remove ${project.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#52525B] transition-colors hover:border-[#FCA5A5] hover:bg-[#FEF2F2] hover:text-[#B91C1C] disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'experience' && (
            <div className="space-y-8">
              <form onSubmit={handleAddExperience} noValidate className="space-y-4">
                <h3 className="text-sm font-semibold text-[#111111]">
                  Add experience role
                </h3>

                {expNotice && (
                  <p className="rounded-lg border border-[#2563EB]/25 bg-[#2563EB]/5 px-4 py-2.5 text-sm text-[#1E40AF]">
                    {expNotice}
                  </p>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="exp-role" className="block text-xs font-medium text-[#3F3F46]">
                      Role title
                    </label>
                    <input
                      id="exp-role"
                      type="text"
                      value={expForm.role}
                      onChange={(e) => setExpForm({ ...expForm, role: e.target.value })}
                      placeholder="e.g. Frontend Engineer"
                      className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                    {expErrors.role && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{expErrors.role}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="exp-period" className="block text-xs font-medium text-[#3F3F46]">
                      Period
                    </label>
                    <input
                      id="exp-period"
                      type="text"
                      value={expForm.period}
                      onChange={(e) => setExpForm({ ...expForm, period: e.target.value })}
                      placeholder="2024 — Present"
                      className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 font-mono text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                    {expErrors.period && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{expErrors.period}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="exp-company" className="block text-xs font-medium text-[#3F3F46]">
                      Company or organization
                    </label>
                    <input
                      id="exp-company"
                      type="text"
                      value={expForm.company}
                      onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
                      placeholder="e.g. Studio North"
                      className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                    {expErrors.company && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{expErrors.company}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="exp-location" className="block text-xs font-medium text-[#3F3F46]">
                      Location
                    </label>
                    <input
                      id="exp-location"
                      type="text"
                      value={expForm.location}
                      onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
                      placeholder="Remote or city"
                      className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="exp-summary" className="block text-xs font-medium text-[#3F3F46]">
                    Summary
                  </label>
                  <textarea
                    id="exp-summary"
                    rows={2}
                    value={expForm.summary}
                    onChange={(e) => setExpForm({ ...expForm, summary: e.target.value })}
                    placeholder="Key responsibilities and measurable impact."
                    className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                  {expErrors.summary && (
                    <p className="mt-1 text-xs text-[#B91C1C]">{expErrors.summary}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center rounded-lg bg-[#111111] px-5 py-2 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#2563EB]"
                >
                  Add Experience
                </button>
              </form>

              <div className="border-t border-[#E4E4E7] pt-6">
                <h3 className="text-sm font-semibold text-[#111111]">
                  Current experience
                </h3>
                <ul className="mt-3 divide-y divide-[#E4E4E7]">
                  {data.experience.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#111111]">
                          {item.role} — {item.company}
                        </p>
                        <p className="text-xs text-[#52525B] font-mono tabular-nums">
                          {item.period} · {item.location}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteExperience(item.id)}
                        disabled={data.experience.length <= 1}
                        aria-label={`Remove ${item.role} at ${item.company}`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#52525B] transition-colors hover:border-[#FCA5A5] hover:bg-[#FEF2F2] hover:text-[#B91C1C] disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E4E7] bg-[#FAFAFA] px-6 py-3.5">
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-[#52525B] whitespace-nowrap transition-colors hover:bg-[#ECEEF2] hover:text-[#111111]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Defaults
          </button>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportChange}
              className="hidden"
              aria-label="Import portfolio JSON file"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-1.5 text-xs font-medium text-[#111111] whitespace-nowrap transition-colors hover:bg-[#F4F4F5]"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Import JSON
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-1.5 text-xs font-medium text-[#111111] whitespace-nowrap transition-colors hover:bg-[#F4F4F5]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export JSON
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
