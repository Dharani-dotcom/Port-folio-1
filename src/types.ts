export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  name: string | null;
  bio: string | null;
  title: string | null;
  createdAt: string | null;
}

export interface Project {
  id: number;
  userId: number;
  title: string;
  description: string;
  imageUrl: string | null;
  githubUrl: string | null;
  liveUrl: string | null;
  tags: string; // Comma-separated list of tags
  featured: boolean;
  createdAt: string | null;
}

export interface Skill {
  id: number;
  userId: number;
  name: string;
  category: string;
  proficiency: number;
  createdAt: string | null;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  createdAt: string | null;
}

export interface PortfolioData {
  user: UserProfile | null;
  projects: Project[];
  skills: Skill[];
}
