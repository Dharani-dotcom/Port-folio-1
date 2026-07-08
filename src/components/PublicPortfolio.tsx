import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Github, 
  ExternalLink, 
  Mail, 
  Send, 
  CheckCircle2, 
  Code, 
  Briefcase, 
  Cpu, 
  Layers, 
  Settings, 
  LogOut,
  User,
  ShieldCheck,
  Check,
  Phone,
  GraduationCap,
  Calendar
} from 'lucide-react';
import { UserProfile, Project, Skill } from '../types.ts';

interface PublicPortfolioProps {
  user: UserProfile | null;
  projects: Project[];
  skills: Skill[];
  onAdminToggle: () => void;
  isAuthenticated: boolean;
  onLogout: () => void;
}

export default function PublicPortfolio({
  user,
  projects,
  skills,
  onAdminToggle,
  isAuthenticated,
  onLogout,
}: PublicPortfolioProps) {
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{ success: boolean; text: string } | null>(null);

  // Extract unique tags from projects
  const allTags = ['All'];
  projects.forEach(p => {
    p.tags.split(',').forEach(tag => {
      const trimmed = tag.trim();
      if (trimmed && !allTags.includes(trimmed)) {
        allTags.push(trimmed);
      }
    });
  });

  // Filter projects by tag
  const filteredProjects = selectedTag === 'All' 
    ? projects 
    : projects.filter(p => p.tags.split(',').map(t => t.trim()).includes(selectedTag));

  // Group skills by category
  const categories = Array.from(new Set(skills.map(s => s.category)));

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const response = await fetch('/api/portfolio/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const resData = await response.json();
      if (response.ok) {
        setSubmitStatus({ success: true, text: 'Thank you! Your message has been received.' });
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        setSubmitStatus({ success: false, text: resData.error || 'Failed to send message.' });
      }
    } catch (error) {
      console.error(error);
      setSubmitStatus({ success: false, text: 'Something went wrong. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-slate-200">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <div className="h-9 w-9 bg-slate-900 rounded-lg flex items-center justify-center text-white font-mono font-bold text-sm shadow-sm">
              {user?.name ? user.name.split(' ').map(n => n[0]).join('') : 'DB'}
            </div>
            <div>
              <span className="font-mono text-xs text-slate-500 tracking-wider">PORTFOLIO OF</span>
              <h1 className="font-semibold text-sm -mt-1">{user?.name || 'Dharani Bharathi'}</h1>
            </div>
          </motion.div>

          <div className="flex items-center gap-6">
            <a href="#projects" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Projects</a>
            <a href="#skills" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Skills</a>
            <a href="#contact" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Contact</a>

            <div className="h-4 w-[1px] bg-slate-200"></div>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <button
                  id="nav-admin-dashboard"
                  onClick={onAdminToggle}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white hover:bg-slate-800 rounded-md text-xs font-medium transition-all shadow-sm"
                >
                  <ShieldCheck size={14} />
                  Dashboard
                </button>
                <button
                  id="nav-logout"
                  onClick={onLogout}
                  className="p-1.5 border border-slate-200 hover:bg-slate-100 rounded-md text-slate-500 hover:text-slate-900 transition-colors"
                  title="Logout"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button
                id="nav-login-toggle"
                onClick={onAdminToggle}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-md text-xs font-medium transition-all"
              >
                <Settings size={14} />
                Admin Panel
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-6 py-20 md:py-32 bg-gradient-to-b from-white to-slate-50">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full text-slate-600 font-mono text-xs mb-6"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Available for Select Client Work
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-sans font-bold text-4xl md:text-6xl tracking-tight text-slate-900 mb-6"
          >
            {user?.title || 'Full-Stack Developer & IT Specialist'}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-base md:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed mb-10"
          >
            {user?.bio || 'I am a 19-year-old IT developer studying at SRM Trichy. I have successfully built and deployed multiple robust IT projects, specializing in scalable web systems, dynamic UI designs, and database integrations.'}
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex items-center justify-center gap-4"
          >
            <a 
              href="#contact" 
              className="px-5 py-2.5 bg-slate-900 text-white font-medium text-sm rounded-lg hover:bg-slate-800 transition-colors shadow-sm"
            >
              Get in Touch
            </a>
            <a 
              href="#projects" 
              className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-medium text-sm rounded-lg hover:bg-slate-50 transition-colors"
            >
              View Projects
            </a>
          </motion.div>
        </div>
      </section>

      {/* Featured Projects */}
      <section id="projects" className="px-6 py-20 max-w-6xl mx-auto scroll-mt-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <span className="font-mono text-xs text-slate-500 tracking-wider">PROJECT WORK</span>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 mt-1">Showcase Projects</h2>
          </div>

          {/* Tags filter */}
          <div className="flex flex-wrap gap-2 mt-4 md:mt-0 max-w-xl">
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium font-mono transition-all ${
                  selectedTag === tag 
                    ? 'bg-slate-900 text-white' 
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Projects grid */}
        {filteredProjects.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-slate-200 rounded-2xl bg-white">
            <Briefcase className="mx-auto text-slate-300 mb-3 animate-pulse" size={32} />
            <p className="text-slate-500 text-sm">No projects matched the selected filter.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, index) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  key={project.id}
                  className="group bg-white border border-slate-100 hover:border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                >
                  <div className="relative aspect-video w-full bg-slate-100 overflow-hidden">
                    {project.imageUrl ? (
                      <img 
                        src={project.imageUrl} 
                        alt={project.title} 
                        referrerPolicy="no-referrer"
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                        <Code size={36} />
                      </div>
                    )}
                    {project.featured && (
                      <span className="absolute top-3 left-3 bg-slate-900 text-white px-2 py-0.5 text-[10px] font-mono rounded tracking-wider uppercase font-semibold">
                        Featured
                      </span>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-semibold text-lg text-slate-900 group-hover:text-slate-950 mb-2">
                        {project.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed mb-6">
                        {project.description}
                      </p>
                    </div>

                    <div>
                      {/* Tags list */}
                      <div className="flex flex-wrap gap-1 mb-6">
                        {project.tags.split(',').map((tag, idx) => (
                          <span 
                            key={idx} 
                            className="text-[10px] font-mono px-2 py-0.5 bg-slate-50 text-slate-600 rounded border border-slate-100"
                          >
                            {tag.trim()}
                          </span>
                        ))}
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-4 pt-4 border-t border-slate-50">
                        {project.githubUrl && (
                          <a 
                            href={project.githubUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 transition-colors"
                          >
                            <Github size={14} />
                            Codebase
                          </a>
                        )}
                        {project.liveUrl && (
                          <a 
                            href={project.liveUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 transition-colors ml-auto"
                          >
                            <ExternalLink size={14} />
                            Live Demo
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Skills Section */}
      <section id="skills" className="bg-white border-y border-slate-100 px-6 py-20 scroll-mt-10">
        <div className="max-w-6xl mx-auto">
          <div className="mb-14">
            <span className="font-mono text-xs text-slate-500 tracking-wider">EXPERTISE MATRIX</span>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 mt-1">Core Tech Stack</h2>
          </div>

          {skills.length === 0 ? (
            <div className="text-center py-10 bg-slate-50 rounded-xl">
              <Cpu className="mx-auto text-slate-300 mb-2" size={32} />
              <p className="text-slate-500 text-sm">No skill listings available.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {categories.map(category => (
                <div key={category} className="space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                    <span className="p-1 bg-slate-900 text-white rounded text-xs font-semibold">
                      {category.substring(0,2).toUpperCase()}
                    </span>
                    <h3 className="font-semibold text-sm text-slate-800 uppercase tracking-wider">{category}</h3>
                  </div>

                  <div className="space-y-4 pt-2">
                    {skills.filter(s => s.category === category).map(skill => (
                      <div key={skill.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">{skill.name}</span>
                          <span className="font-mono text-slate-500 font-semibold">{skill.proficiency}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            whileInView={{ width: `${skill.proficiency}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                            className="h-full bg-slate-900 rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="px-6 py-20 max-w-4xl mx-auto scroll-mt-10">
        <div className="grid md:grid-cols-5 gap-12">
          {/* Info Side */}
          <div className="md:col-span-2 space-y-6">
            <div>
              <span className="font-mono text-xs text-slate-500 tracking-wider">TALK TO ME</span>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 mt-1">Let's Connect</h2>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              Have a project query, job opportunity, or just want to discuss software systems? Drop me a line, and I will get back to you shortly.
            </p>

            <div className="space-y-3 pt-4">
              <div className="flex items-center gap-3 text-slate-600 text-sm">
                <div className="h-8 w-8 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-500">
                  <Mail size={14} />
                </div>
                <span>{user?.email || 'bharathidharani52@gmail.com'}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600 text-sm">
                <div className="h-8 w-8 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-500">
                  <Phone size={14} />
                </div>
                <span>+91 7867074080</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600 text-sm">
                <div className="h-8 w-8 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-500">
                  <GraduationCap size={14} />
                </div>
                <span>SRM Trichy</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600 text-sm">
                <div className="h-8 w-8 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-500">
                  <Calendar size={14} />
                </div>
                <span>19 Years Old</span>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="md:col-span-3 bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="contact-name" className="text-xs font-semibold text-slate-700">Your Name</label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 hover:border-slate-300 focus:border-slate-900 rounded-lg text-sm transition-colors outline-none bg-slate-50/50"
                    placeholder="Jane Doe"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="contact-email" className="text-xs font-semibold text-slate-700">Email Address</label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 hover:border-slate-300 focus:border-slate-900 rounded-lg text-sm transition-colors outline-none bg-slate-50/50"
                    placeholder="jane@example.com"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="contact-subject" className="text-xs font-semibold text-slate-700">Subject</label>
                <input
                  id="contact-subject"
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 hover:border-slate-300 focus:border-slate-900 rounded-lg text-sm transition-colors outline-none bg-slate-50/50"
                  placeholder="Inquiry about new project"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="contact-message" className="text-xs font-semibold text-slate-700">Message</label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 hover:border-slate-300 focus:border-slate-900 rounded-lg text-sm transition-colors outline-none resize-none bg-slate-50/50"
                  placeholder="Hey, I'd love to connect..."
                />
              </div>

              {submitStatus && (
                <div className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 ${
                  submitStatus.success 
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' 
                    : 'bg-rose-50 text-rose-800 border border-rose-100'
                }`}>
                  {submitStatus.success && <CheckCircle2 size={14} className="flex-shrink-0" />}
                  <span>{submitStatus.text}</span>
                </div>
              )}

              <button
                id="contact-submit"
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-medium text-sm rounded-lg transition-colors shadow-sm cursor-pointer"
              >
                {isSubmitting ? (
                  <span className="h-4 w-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <>
                    <Send size={14} />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-white py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <p className="text-xs text-slate-400 font-mono">
              © {new Date().getFullYear()} {user?.name || 'Dharani Bharathi'}. All rights reserved.
            </p>
            <p className="text-[10px] text-slate-400 mt-1 font-mono">
              Powered by Node.js, Express, PostgreSQL & Drizzle ORM.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="h-8 w-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            >
              <Github size={16} />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
