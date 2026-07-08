import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit, 
  User, 
  Briefcase, 
  Cpu, 
  Mail, 
  ChevronLeft, 
  Save, 
  X, 
  Check, 
  FileText,
  Eye,
  AlertCircle
} from 'lucide-react';
import { UserProfile, Project, Skill, ContactMessage } from '../types.ts';
import { auth } from '../lib/firebase.ts';

interface AdminDashboardProps {
  initialUser: UserProfile | null;
  initialProjects: Project[];
  initialSkills: Skill[];
  onBack: () => void;
  onRefresh: () => Promise<void>;
}

type Tab = 'profile' | 'projects' | 'skills' | 'messages';

export default function AdminDashboard({
  initialUser,
  initialProjects,
  initialSkills,
  onBack,
  onRefresh,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(initialUser);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [skills, setSkills] = useState<Skill[]>(initialSkills);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  // Status indicators
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Forms state
  const [profileForm, setProfileForm] = useState({
    name: initialUser?.name || '',
    title: initialUser?.title || '',
    bio: initialUser?.bio || '',
  });

  // Project dialog/form state
  const [isProjectFormOpen, setIsProjectFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    imageUrl: '',
    githubUrl: '',
    liveUrl: '',
    tags: '',
    featured: false,
  });

  // Skill inline-add state
  const [newSkill, setNewSkill] = useState({
    name: '',
    category: 'Frontend',
    proficiency: 80,
  });

  useEffect(() => {
    setUserProfile(initialUser);
    if (initialUser) {
      setProfileForm({
        name: initialUser.name || '',
        title: initialUser.title || '',
        bio: initialUser.bio || '',
      });
    }
  }, [initialUser]);

  useEffect(() => {
    setProjects(initialProjects);
  }, [initialProjects]);

  useEffect(() => {
    setSkills(initialSkills);
  }, [initialSkills]);

  // Load visitor messages from database
  const fetchMessages = async () => {
    setIsLoadingMessages(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) return;

      const res = await fetch('/api/portfolio/messages', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error('Error fetching admin messages:', err);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'messages') {
      fetchMessages();
    }
  }, [activeTab]);

  const showStatus = (type: 'success' | 'error', text: string) => {
    setStatus({ type, text });
    setTimeout(() => setStatus(null), 4000);
  };

  // 1. Profile actions
  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('Not authenticated');

      const res = await fetch('/api/portfolio/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profileForm)
      });

      const data = await res.json();
      if (res.ok) {
        setUserProfile(data.user);
        await onRefresh();
        showStatus('success', 'Biography details updated successfully!');
      } else {
        showStatus('error', data.error || 'Failed to update biography.');
      }
    } catch (err: any) {
      showStatus('error', err.message || 'An error occurred.');
    } finally {
      setIsSaving(false);
    }
  };

  // 2. Project actions
  const openNewProjectForm = () => {
    setEditingProject(null);
    setProjectForm({
      title: '',
      description: '',
      imageUrl: '',
      githubUrl: '',
      liveUrl: '',
      tags: '',
      featured: false,
    });
    setIsProjectFormOpen(true);
  };

  const openEditProjectForm = (proj: Project) => {
    setEditingProject(proj);
    setProjectForm({
      title: proj.title,
      description: proj.description,
      imageUrl: proj.imageUrl || '',
      githubUrl: proj.githubUrl || '',
      liveUrl: proj.liveUrl || '',
      tags: proj.tags,
      featured: proj.featured,
    });
    setIsProjectFormOpen(true);
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.title || !projectForm.description || !projectForm.tags) {
      showStatus('error', 'Please fill in all required fields.');
      return;
    }

    setIsSaving(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('Not authenticated');

      const url = editingProject 
        ? `/api/portfolio/projects/${editingProject.id}` 
        : '/api/portfolio/projects';
      
      const method = editingProject ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(projectForm)
      });

      const data = await res.json();
      if (res.ok) {
        setIsProjectFormOpen(false);
        await onRefresh();
        showStatus('success', editingProject ? 'Project updated successfully!' : 'Project created successfully!');
      } else {
        showStatus('error', data.error || 'Operation failed.');
      }
    } catch (err: any) {
      showStatus('error', err.message || 'An error occurred.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleProjectDelete = async (projId: number) => {
    if (!confirm('Are you sure you want to delete this project? This is irreversible.')) return;

    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('Not authenticated');

      const res = await fetch(`/api/portfolio/projects/${projId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        await onRefresh();
        showStatus('success', 'Project deleted successfully!');
      } else {
        const data = await res.json();
        showStatus('error', data.error || 'Failed to delete project.');
      }
    } catch (err: any) {
      showStatus('error', err.message || 'An error occurred.');
    }
  };

  // 3. Skill actions
  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.name || !newSkill.category) {
      showStatus('error', 'Please provide skill name.');
      return;
    }

    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('Not authenticated');

      const res = await fetch('/api/portfolio/skills', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newSkill)
      });

      if (res.ok) {
        setNewSkill({ name: '', category: 'Frontend', proficiency: 80 });
        await onRefresh();
        showStatus('success', 'Skill added successfully!');
      } else {
        const data = await res.json();
        showStatus('error', data.error || 'Failed to add skill.');
      }
    } catch (err: any) {
      showStatus('error', err.message || 'An error occurred.');
    }
  };

  const handleSkillDelete = async (skillId: number) => {
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('Not authenticated');

      const res = await fetch(`/api/portfolio/skills/${skillId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        await onRefresh();
        showStatus('success', 'Skill removed successfully!');
      } else {
        const data = await res.json();
        showStatus('error', data.error || 'Failed to delete skill.');
      }
    } catch (err: any) {
      showStatus('error', err.message || 'An error occurred.');
    }
  };

  // 4. Message actions
  const handleMessageDelete = async (msgId: number) => {
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('Not authenticated');

      const res = await fetch(`/api/portfolio/messages/${msgId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        setMessages(prev => prev.filter(m => m.id !== msgId));
        showStatus('success', 'Message cleared from archive.');
      } else {
        const data = await res.json();
        showStatus('error', data.error || 'Failed to clear message.');
      }
    } catch (err: any) {
      showStatus('error', err.message || 'An error occurred.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800">
      {/* Dashboard Top Navigation */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            id="back-to-portfolio"
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <ChevronLeft size={14} />
            Back to Portfolio
          </button>
          
          <div className="text-center">
            <span className="font-mono text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded uppercase font-semibold">Admin Workspace</span>
            <h1 className="text-sm font-bold text-slate-900 mt-0.5">Console Manager</h1>
          </div>

          <div className="h-6 w-6"></div> {/* Spacer */}
        </div>
      </div>

      {/* Main Content Body */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Status Messages */}
        {status && (
          <div className={`mb-6 p-4 rounded-xl text-xs font-semibold flex items-center gap-2 border shadow-sm ${
            status.type === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-100' 
              : 'bg-rose-50 text-rose-800 border-rose-100'
          }`}>
            <AlertCircle size={16} />
            <span>{status.text}</span>
          </div>
        )}

        <div className="grid md:grid-cols-4 gap-8">
          {/* Dashboard Sidebar Navigation */}
          <div className="md:col-span-1 space-y-1">
            <button
              id="tab-profile"
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold text-left transition-all ${
                activeTab === 'profile'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50/50'
              }`}
            >
              <User size={16} />
              Biography & Profile
            </button>
            <button
              id="tab-projects"
              onClick={() => setActiveTab('projects')}
              className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold text-left transition-all ${
                activeTab === 'projects'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50/50'
              }`}
            >
              <Briefcase size={16} />
              Projects Showcase
            </button>
            <button
              id="tab-skills"
              onClick={() => setActiveTab('skills')}
              className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold text-left transition-all ${
                activeTab === 'skills'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50/50'
              }`}
            >
              <Cpu size={16} />
              Skills Stack
            </button>
            <button
              id="tab-messages"
              onClick={() => setActiveTab('messages')}
              className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold text-left transition-all ${
                activeTab === 'messages'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50/50'
              }`}
            >
              <Mail size={16} />
              Visitor Inquiries
              {messages.length > 0 && (
                <span className="ml-auto px-2 py-0.5 bg-rose-500 text-white text-[10px] rounded-full font-bold">
                  {messages.length}
                </span>
              )}
            </button>
          </div>

          {/* Tab Workspaces */}
          <div className="md:col-span-3">
            {/* 1. Profile Panel */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="border-b border-slate-100 pb-4 mb-6">
                  <h2 className="text-base font-bold text-slate-900">Edit Biography</h2>
                  <p className="text-xs text-slate-500">Configure your professional title, biography, and displays.</p>
                </div>

                <form onSubmit={handleProfileSave} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label htmlFor="admin-name" className="text-xs font-semibold text-slate-700">Display Name</label>
                      <input
                        id="admin-name"
                        type="text"
                        required
                        value={profileForm.name}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:border-slate-900 focus:bg-white outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="admin-title" className="text-xs font-semibold text-slate-700">Professional Subtitle / Title</label>
                      <input
                        id="admin-title"
                        type="text"
                        required
                        value={profileForm.title}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:border-slate-900 focus:bg-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="admin-bio" className="text-xs font-semibold text-slate-700">About Me / Biography Narrative</label>
                    <textarea
                      id="admin-bio"
                      required
                      rows={6}
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:border-slate-900 focus:bg-white outline-none resize-none"
                    />
                  </div>

                  <button
                    id="save-profile"
                    type="submit"
                    disabled={isSaving}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors shadow-sm cursor-pointer ml-auto disabled:bg-slate-300"
                  >
                    <Save size={14} />
                    {isSaving ? 'Saving...' : 'Save Biography'}
                  </button>
                </form>
              </div>
            )}

            {/* 2. Projects Panel */}
            {activeTab === 'projects' && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Showcase Projects</h2>
                    <p className="text-xs text-slate-500">Add, edit, or remove work displayed in your projects grid.</p>
                  </div>
                  <button
                    id="add-project-btn"
                    onClick={openNewProjectForm}
                    className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors shadow-sm cursor-pointer"
                  >
                    <Plus size={14} />
                    New Project
                  </button>
                </div>

                {/* Projects Table List */}
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  <div className="divide-y divide-slate-100">
                    {projects.length === 0 ? (
                      <div className="p-12 text-center text-slate-500 text-xs">
                        No projects created yet. Click "New Project" to display your work!
                      </div>
                    ) : (
                      projects.map(proj => (
                        <div key={proj.id} className="p-4 flex items-center gap-4 hover:bg-slate-50/50 transition-colors">
                          <div className="h-12 w-20 bg-slate-100 border border-slate-200 rounded-lg overflow-hidden flex-shrink-0">
                            {proj.imageUrl ? (
                              <img src={proj.imageUrl} alt="" referrerPolicy="no-referrer" className="object-cover w-full h-full" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-400">
                                <FileText size={16} />
                              </div>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-bold text-slate-900 truncate">{proj.title}</h3>
                              {proj.featured && (
                                <span className="bg-slate-100 text-slate-700 font-mono text-[8px] font-bold px-1.5 py-0.5 rounded">FEATURED</span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 truncate mt-0.5">{proj.description}</p>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                              id={`edit-project-${proj.id}`}
                              onClick={() => openEditProjectForm(proj)}
                              className="p-1.5 hover:bg-slate-100 rounded text-slate-600 hover:text-slate-900 transition-colors"
                              title="Edit Project"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              id={`delete-project-${proj.id}`}
                              onClick={() => handleProjectDelete(proj.id)}
                              className="p-1.5 hover:bg-rose-50 rounded text-slate-500 hover:text-rose-600 transition-colors"
                              title="Delete Project"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Add/Edit Project Dialogue Overlay */}
                {isProjectFormOpen && (
                  <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 overflow-hidden shadow-xl max-h-[90vh] flex flex-col">
                      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="font-bold text-slate-900 text-sm">
                          {editingProject ? 'Edit Showcase Project' : 'Add New Showcase Project'}
                        </h3>
                        <button onClick={() => setIsProjectFormOpen(false)} className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600">
                          <X size={16} />
                        </button>
                      </div>

                      <form onSubmit={handleProjectSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label htmlFor="proj-title" className="text-xs font-semibold text-slate-700">Project Title *</label>
                            <input
                              id="proj-title"
                              type="text"
                              required
                              value={projectForm.title}
                              onChange={(e) => setProjectForm(prev => ({ ...prev, title: e.target.value }))}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-slate-950 bg-slate-50/50"
                              placeholder="e.g. My Awesome App"
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="proj-tags" className="text-xs font-semibold text-slate-700">Technologies / Tags *</label>
                            <input
                              id="proj-tags"
                              type="text"
                              required
                              value={projectForm.tags}
                              onChange={(e) => setProjectForm(prev => ({ ...prev, tags: e.target.value }))}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-slate-950 bg-slate-50/50"
                              placeholder="Comma separated: React, Node, SQL"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label htmlFor="proj-desc" className="text-xs font-semibold text-slate-700">Detailed Description *</label>
                          <textarea
                            id="proj-desc"
                            required
                            rows={3}
                            value={projectForm.description}
                            onChange={(e) => setProjectForm(prev => ({ ...prev, description: e.target.value }))}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-slate-950 bg-slate-50/50 resize-none"
                            placeholder="Describe what the project does, key technical details..."
                          />
                        </div>

                        <div className="space-y-1">
                          <label htmlFor="proj-image" className="text-xs font-semibold text-slate-700">Showcase Image URL</label>
                          <input
                            id="proj-image"
                            type="url"
                            value={projectForm.imageUrl}
                            onChange={(e) => setProjectForm(prev => ({ ...prev, imageUrl: e.target.value }))}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-slate-950 bg-slate-50/50"
                            placeholder="https://images.unsplash.com/... or leave empty"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label htmlFor="proj-github" className="text-xs font-semibold text-slate-700">Codebase URL (GitHub)</label>
                            <input
                              id="proj-github"
                              type="url"
                              value={projectForm.githubUrl}
                              onChange={(e) => setProjectForm(prev => ({ ...prev, githubUrl: e.target.value }))}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-slate-950 bg-slate-50/50"
                              placeholder="https://github.com/..."
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="proj-live" className="text-xs font-semibold text-slate-700">Deployment / Live Demo URL</label>
                            <input
                              id="proj-live"
                              type="url"
                              value={projectForm.liveUrl}
                              onChange={(e) => setProjectForm(prev => ({ ...prev, liveUrl: e.target.value }))}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-slate-950 bg-slate-50/50"
                              placeholder="https://..."
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                          <input
                            id="proj-featured"
                            type="checkbox"
                            checked={projectForm.featured}
                            onChange={(e) => setProjectForm(prev => ({ ...prev, featured: e.target.checked }))}
                            className="h-4 w-4 rounded border-slate-200 text-slate-900 focus:ring-slate-900"
                          />
                          <label htmlFor="proj-featured" className="text-xs font-medium text-slate-700">Feature this project at the top of the grid</label>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => setIsProjectFormOpen(false)}
                            className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                          <button
                            id="submit-project"
                            type="submit"
                            disabled={isSaving}
                            className="px-4 py-2 bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-300 rounded-lg text-xs font-semibold shadow-sm cursor-pointer"
                          >
                            {isSaving ? 'Saving...' : editingProject ? 'Update Project' : 'Create Project'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3. Skills Panel */}
            {activeTab === 'skills' && (
              <div className="space-y-6">
                {/* Inline Add Skill form */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <div className="border-b border-slate-100 pb-4 mb-6">
                    <h2 className="text-base font-bold text-slate-900">Skills Management</h2>
                    <p className="text-xs text-slate-500">Manage technical stack categories and competency metrics.</p>
                  </div>

                  <form onSubmit={handleAddSkill} className="grid md:grid-cols-4 gap-4 items-end">
                    <div className="space-y-1">
                      <label htmlFor="skill-name" className="text-xs font-semibold text-slate-700">Skill Name</label>
                      <input
                        id="skill-name"
                        type="text"
                        required
                        value={newSkill.name}
                        onChange={(e) => setNewSkill(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 outline-none focus:bg-white"
                        placeholder="e.g. Docker, TypeScript"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="skill-category" className="text-xs font-semibold text-slate-700">Category Group</label>
                      <select
                        id="skill-category"
                        value={newSkill.category}
                        onChange={(e) => setNewSkill(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 outline-none focus:bg-white"
                      >
                        <option value="Frontend">Frontend</option>
                        <option value="Backend">Backend</option>
                        <option value="DevOps">DevOps</option>
                        <option value="Languages">Languages</option>
                        <option value="Tools">Tools</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="skill-prof" className="text-xs font-semibold text-slate-700">Proficiency Percentage</label>
                      <input
                        id="skill-prof"
                        type="number"
                        min="1"
                        max="100"
                        value={newSkill.proficiency}
                        onChange={(e) => setNewSkill(prev => ({ ...prev, proficiency: parseInt(e.target.value) || 80 }))}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50/50 outline-none focus:bg-white"
                      />
                    </div>
                    <button
                      id="submit-skill"
                      type="submit"
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-sm cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Plus size={14} />
                      Add Skill
                    </button>
                  </form>
                </div>

                {/* Skills listing */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="divide-y divide-slate-100">
                    {skills.length === 0 ? (
                      <div className="p-12 text-center text-slate-500 text-xs">
                        No skills listed yet. Add items above to build your expertise chart!
                      </div>
                    ) : (
                      skills.map(skill => (
                        <div key={skill.id} className="p-4 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-0.5 font-mono text-[9px] bg-slate-100 border border-slate-200 text-slate-600 rounded">
                              {skill.category}
                            </span>
                            <span className="text-sm font-semibold text-slate-800">{skill.name}</span>
                          </div>

                          <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-bold text-slate-500">{skill.proficiency}%</span>
                              <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-slate-900 rounded-full" style={{ width: `${skill.proficiency}%` }}></div>
                              </div>
                            </div>
                            <button
                              id={`delete-skill-${skill.id}`}
                              onClick={() => handleSkillDelete(skill.id)}
                              className="p-1 border border-transparent hover:border-slate-200 hover:bg-slate-50 rounded text-slate-400 hover:text-rose-600 transition-colors"
                              title="Delete Skill"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 4. Messages Panel */}
            {activeTab === 'messages' && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h2 className="text-base font-bold text-slate-900">Visitor Contact Log</h2>
                  <p className="text-xs text-slate-500">Read and archive contact forms received from prospective clients.</p>
                </div>

                <div className="space-y-4">
                  {isLoadingMessages ? (
                    <div className="bg-white rounded-2xl p-12 text-center text-slate-500 text-xs border border-slate-200 flex flex-col items-center justify-center gap-2">
                      <span className="h-6 w-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin"></span>
                      Loading log archive...
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center text-slate-500 text-xs border border-slate-200 shadow-sm">
                      No visitor messages received yet.
                    </div>
                  ) : (
                    messages.map(msg => (
                      <div key={msg.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between gap-4 hover:border-slate-300 transition-all">
                        <div className="space-y-3 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="text-sm font-bold text-slate-900">{msg.name}</span>
                            <span className="text-xs text-slate-500 font-mono">({msg.email})</span>
                            <span className="text-[10px] text-slate-400 font-mono ml-auto md:ml-0">
                              {msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : ''}
                            </span>
                          </div>

                          <div className="border-t border-slate-50 pt-2 space-y-1">
                            <span className="text-xs font-mono text-slate-400">SUBJECT: {msg.subject || 'Inquiry'}</span>
                            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100 whitespace-pre-wrap">
                              {msg.message}
                            </p>
                          </div>
                        </div>

                        <div className="flex-shrink-0 self-end md:self-start">
                          <button
                            id={`delete-message-${msg.id}`}
                            onClick={() => handleMessageDelete(msg.id)}
                            className="p-2 border border-slate-200 hover:border-rose-200 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
                            title="Delete and Archive"
                          >
                            <Trash2 size={14} />
                            Clear Message
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
