import { useEffect, useState, type FormEvent } from 'react';
import { Check, Download, RotateCcw, Trash2, X } from 'lucide-react';
import {
  PROJECT_CATEGORIES,
  createProjectFromInput,
  serializePortfolioExport,
  validateProjectInput,
} from '../utils/portfolioLogic';
import type {
  CustomProjectInput,
  PortfolioData,
  ProjectCategory,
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

export function CustomizeModal({
  open,
  data,
  onSaveData,
  onResetDefaults,
  onClose,
}: CustomizeModalProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'projects'>('profile');
  const [name, setName] = useState(data.profile.name);
  const [kicker, setKicker] = useState(data.profile.kicker);
  const [headline, setHeadline] = useState(data.profile.headline);
  const [lead, setLead] = useState(data.profile.lead);
  const [email, setEmail] = useState(data.profile.email);
  const [location, setLocation] = useState(data.profile.location);
  const [githubUrl, setGithubUrl] = useState(data.profile.githubUrl);
  const [linkedinUrl, setLinkedinUrl] = useState(data.profile.linkedinUrl);
  const [profileSaved, setProfileSaved] = useState(false);

  const [projectForm, setProjectForm] = useState<CustomProjectInput>(EMPTY_PROJECT_FORM);
  const [projectErrors, setProjectErrors] = useState<Record<string, string>>({});
  const [projectAddedName, setProjectAddedName] = useState<string | null>(null);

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
    setGithubUrl(data.profile.githubUrl);
    setLinkedinUrl(data.profile.linkedinUrl);
    setProfileSaved(false);
    setProjectAddedName(null);
    setProjectErrors({});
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
        githubUrl: githubUrl.trim(),
        linkedinUrl: linkedinUrl.trim(),
      },
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2200);
  };

  const handleAddProject = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateProjectInput(projectForm);
    setProjectErrors(validation.errors);
    if (!validation.isValid) {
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
    setProjectAddedName(newProject.title);
    setProjectForm(EMPTY_PROJECT_FORM);
    setProjectErrors({});
  };

  const handleDeleteProject = (id: string) => {
    if (data.projects.length <= 1) {
      return;
    }
    onSaveData({
      ...data,
      projects: data.projects.filter((item) => item.id !== id),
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
        <div className="flex items-center justify-between gap-4 border-b border-[#E4E4E7] px-6 py-4">
          <div className="flex items-center gap-4">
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
          {activeTab === 'profile' ? (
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
                    Role & discipline line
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
          ) : (
            <div className="space-y-8">
              <form onSubmit={handleAddProject} noValidate className="space-y-4">
                <h3 className="text-sm font-semibold text-[#111111]">
                  Add a new project
                </h3>

                {projectAddedName && (
                  <p className="rounded-lg border border-[#2563EB]/25 bg-[#2563EB]/5 px-4 py-2.5 text-sm text-[#1E40AF]">
                    Added &ldquo;{projectAddedName}&rdquo; to your portfolio grid.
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

                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center rounded-lg bg-[#111111] px-5 py-2 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#2563EB]"
                >
                  Add Project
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
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(project.id)}
                        disabled={data.projects.length <= 1}
                        aria-label={`Remove ${project.title}`}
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
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-4 py-1.5 text-xs font-medium text-[#111111] whitespace-nowrap transition-colors hover:bg-[#F4F4F5]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export JSON
          </button>
        </div>
      </div>
    </div>
  );
}
