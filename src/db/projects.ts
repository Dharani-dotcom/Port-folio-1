import { db } from './index.ts';
import { projects } from './schema.ts';
import { eq, and } from 'drizzle-orm';

export async function getAllProjects() {
  try {
    return await db.select().from(projects).orderBy(projects.createdAt);
  } catch (error) {
    console.error("Database query failed inside getAllProjects:", error);
    throw new Error("Failed to fetch projects.", { cause: error });
  }
}

export async function createProject(projectData: {
  userId: number;
  title: string;
  description: string;
  imageUrl?: string;
  githubUrl?: string;
  liveUrl?: string;
  tags: string;
  featured?: boolean;
}) {
  try {
    const result = await db.insert(projects)
      .values({
        userId: projectData.userId,
        title: projectData.title,
        description: projectData.description,
        imageUrl: projectData.imageUrl || '',
        githubUrl: projectData.githubUrl || '',
        liveUrl: projectData.liveUrl || '',
        tags: projectData.tags,
        featured: projectData.featured ?? false,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error("Database query failed inside createProject:", error);
    throw new Error("Failed to create project.", { cause: error });
  }
}

export async function updateProject(
  projectId: number,
  userId: number,
  projectData: {
    title?: string;
    description?: string;
    imageUrl?: string;
    githubUrl?: string;
    liveUrl?: string;
    tags?: string;
    featured?: boolean;
  }
) {
  try {
    const result = await db.update(projects)
      .set(projectData)
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error("Database query failed inside updateProject:", error);
    throw new Error("Failed to update project.", { cause: error });
  }
}

export async function deleteProject(projectId: number, userId: number) {
  try {
    const result = await db.delete(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error("Database query failed inside deleteProject:", error);
    throw new Error("Failed to delete project.", { cause: error });
  }
}
