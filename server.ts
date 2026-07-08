import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

import { seedIfEmpty } from './src/db/seed.ts';
import { getPublicProfile, getOrCreateUser, getUserProfileByUid, updateUserProfile } from './src/db/users.ts';
import { getAllProjects, createProject, updateProject, deleteProject } from './src/db/projects.ts';
import { getAllSkills, createSkill, updateSkill, deleteSkill } from './src/db/skills.ts';
import { createContactMessage, getAllContactMessages, deleteContactMessage } from './src/db/messages.ts';
import { requireAuth, AuthRequest } from './src/middleware/auth.ts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // Run database seeding if the database is fresh
  await seedIfEmpty();

  // ==========================================
  // PUBLIC PORTFOLIO API ENDPOINTS
  // ==========================================

  // Fetch full portfolio (user, projects, skills)
  app.get('/api/portfolio/public', async (req, res) => {
    try {
      const user = await getPublicProfile();
      const projectsList = await getAllProjects();
      const skillsList = await getAllSkills();

      res.json({
        user,
        projects: projectsList,
        skills: skillsList,
      });
    } catch (error: any) {
      console.error('Error fetching public portfolio details:', error);
      res.status(500).json({ error: 'Failed to load portfolio details.' });
    }
  });

  // Submit contact message from visitor
  app.post('/api/portfolio/messages', async (req, res) => {
    try {
      const { name, email, subject, message } = req.body;
      if (!name || !email || !message) {
        return res.status(400).json({ error: 'Name, email, and message are required fields.' });
      }

      const newMessage = await createContactMessage({ name, email, subject, message });
      res.status(201).json({ success: true, message: 'Message sent successfully!', data: newMessage });
    } catch (error: any) {
      console.error('Error submitting contact message:', error);
      res.status(500).json({ error: 'Failed to submit contact message.' });
    }
  });

  // ==========================================
  // AUTHENTICATED ENDPOINTS (ADMIN CONTROLS)
  // ==========================================

  // Authenticate & synchronize logged-in owner profile
  app.post('/api/auth/sync', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user || !req.user.email) {
        return res.status(400).json({ error: 'Invalid user authentication payload.' });
      }

      const dbUser = await getOrCreateUser(req.user.uid, req.user.email, req.user.name);
      res.json({ success: true, user: dbUser });
    } catch (error: any) {
      console.error('Error in auth sync:', error);
      res.status(500).json({ error: 'Authentication synchronization failed.' });
    }
  });

  // Update Portfolio Owner Biography & Details
  app.put('/api/portfolio/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

      const { name, title, bio } = req.body;
      const updatedProfile = await updateUserProfile(req.user.uid, { name, title, bio });

      res.json({ success: true, user: updatedProfile });
    } catch (error: any) {
      console.error('Error updating profile:', error);
      res.status(500).json({ error: 'Failed to update biography details.' });
    }
  });

  // Create Project
  app.post('/api/portfolio/projects', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

      const dbUser = await getUserProfileByUid(req.user.uid);
      if (!dbUser) return res.status(404).json({ error: 'User profile not found.' });

      const { title, description, imageUrl, githubUrl, liveUrl, tags, featured } = req.body;
      if (!title || !description || !tags) {
        return res.status(400).json({ error: 'Title, description, and tags are required.' });
      }

      const project = await createProject({
        userId: dbUser.id,
        title,
        description,
        imageUrl,
        githubUrl,
        liveUrl,
        tags,
        featured,
      });

      res.status(201).json({ success: true, project });
    } catch (error: any) {
      console.error('Error creating project:', error);
      res.status(500).json({ error: 'Failed to create new showcase project.' });
    }
  });

  // Update Project
  app.put('/api/portfolio/projects/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

      const dbUser = await getUserProfileByUid(req.user.uid);
      if (!dbUser) return res.status(404).json({ error: 'User profile not found.' });

      const projectId = parseInt(req.params.id);
      if (isNaN(projectId)) return res.status(400).json({ error: 'Invalid project ID.' });

      const updated = await updateProject(projectId, dbUser.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: 'Project not found or unauthorized to update.' });
      }

      res.json({ success: true, project: updated });
    } catch (error: any) {
      console.error('Error updating project:', error);
      res.status(500).json({ error: 'Failed to update project.' });
    }
  });

  // Delete Project
  app.delete('/api/portfolio/projects/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

      const dbUser = await getUserProfileByUid(req.user.uid);
      if (!dbUser) return res.status(404).json({ error: 'User profile not found.' });

      const projectId = parseInt(req.params.id);
      if (isNaN(projectId)) return res.status(400).json({ error: 'Invalid project ID.' });

      const deleted = await deleteProject(projectId, dbUser.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Project not found or unauthorized to delete.' });
      }

      res.json({ success: true, message: 'Project deleted successfully.', project: deleted });
    } catch (error: any) {
      console.error('Error deleting project:', error);
      res.status(500).json({ error: 'Failed to delete project.' });
    }
  });

  // Create Skill
  app.post('/api/portfolio/skills', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

      const dbUser = await getUserProfileByUid(req.user.uid);
      if (!dbUser) return res.status(404).json({ error: 'User profile not found.' });

      const { name, category, proficiency } = req.body;
      if (!name || !category) {
        return res.status(400).json({ error: 'Name and category are required.' });
      }

      const skill = await createSkill({
        userId: dbUser.id,
        name,
        category,
        proficiency,
      });

      res.status(201).json({ success: true, skill });
    } catch (error: any) {
      console.error('Error creating skill:', error);
      res.status(500).json({ error: 'Failed to add skill.' });
    }
  });

  // Update Skill
  app.put('/api/portfolio/skills/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

      const dbUser = await getUserProfileByUid(req.user.uid);
      if (!dbUser) return res.status(404).json({ error: 'User profile not found.' });

      const skillId = parseInt(req.params.id);
      if (isNaN(skillId)) return res.status(400).json({ error: 'Invalid skill ID.' });

      const updated = await updateSkill(skillId, dbUser.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: 'Skill not found or unauthorized to update.' });
      }

      res.json({ success: true, skill: updated });
    } catch (error: any) {
      console.error('Error updating skill:', error);
      res.status(500).json({ error: 'Failed to update skill.' });
    }
  });

  // Delete Skill
  app.delete('/api/portfolio/skills/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

      const dbUser = await getUserProfileByUid(req.user.uid);
      if (!dbUser) return res.status(404).json({ error: 'User profile not found.' });

      const skillId = parseInt(req.params.id);
      if (isNaN(skillId)) return res.status(400).json({ error: 'Invalid skill ID.' });

      const deleted = await deleteSkill(skillId, dbUser.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Skill not found or unauthorized to delete.' });
      }

      res.json({ success: true, message: 'Skill deleted successfully.', skill: deleted });
    } catch (error: any) {
      console.error('Error deleting skill:', error);
      res.status(500).json({ error: 'Failed to delete skill.' });
    }
  });

  // Fetch received Contact Messages (Private Admin)
  app.get('/api/portfolio/messages', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

      const messagesList = await getAllContactMessages();
      res.json({ success: true, messages: messagesList });
    } catch (error: any) {
      console.error('Error fetching admin messages:', error);
      res.status(500).json({ error: 'Failed to load received contact messages.' });
    }
  });

  // Delete Contact Message
  app.delete('/api/portfolio/messages/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

      const messageId = parseInt(req.params.id);
      if (isNaN(messageId)) return res.status(400).json({ error: 'Invalid message ID.' });

      const deleted = await deleteContactMessage(messageId);
      if (!deleted) {
        return res.status(404).json({ error: 'Message not found.' });
      }

      res.json({ success: true, message: 'Message deleted successfully.', data: deleted });
    } catch (error: any) {
      console.error('Error deleting contact message:', error);
      res.status(500).json({ error: 'Failed to delete message.' });
    }
  });

  // ==========================================
  // DEV VS PRODUCTION INTEGRATION (VITE)
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Portfolio backend running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
