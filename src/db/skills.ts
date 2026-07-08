import { db } from './index.ts';
import { skills } from './schema.ts';
import { eq, and } from 'drizzle-orm';

export async function getAllSkills() {
  try {
    return await db.select().from(skills).orderBy(skills.category, skills.name);
  } catch (error) {
    console.error("Database query failed inside getAllSkills:", error);
    throw new Error("Failed to fetch skills.", { cause: error });
  }
}

export async function createSkill(skillData: {
  userId: number;
  name: string;
  category: string;
  proficiency?: number;
}) {
  try {
    const result = await db.insert(skills)
      .values({
        userId: skillData.userId,
        name: skillData.name,
        category: skillData.category,
        proficiency: skillData.proficiency ?? 80,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error("Database query failed inside createSkill:", error);
    throw new Error("Failed to create skill.", { cause: error });
  }
}

export async function updateSkill(
  skillId: number,
  userId: number,
  skillData: {
    name?: string;
    category?: string;
    proficiency?: number;
  }
) {
  try {
    const result = await db.update(skills)
      .set(skillData)
      .where(and(eq(skills.id, skillId), eq(skills.userId, userId)))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error("Database query failed inside updateSkill:", error);
    throw new Error("Failed to update skill.", { cause: error });
  }
}

export async function deleteSkill(skillId: number, userId: number) {
  try {
    const result = await db.delete(skills)
      .where(and(eq(skills.id, skillId), eq(skills.userId, userId)))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error("Database query failed inside deleteSkill:", error);
    throw new Error("Failed to delete skill.", { cause: error });
  }
}
