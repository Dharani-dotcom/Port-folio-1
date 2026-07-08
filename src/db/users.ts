import { db } from './index.ts';
import { users } from './schema.ts';
import { eq } from 'drizzle-orm';

export async function getOrCreateUser(uid: string, email: string, name?: string) {
  try {
    const result = await db.insert(users)
      .values({
        uid,
        email,
        name: name || email.split('@')[0],
        title: 'Full Stack Developer',
        bio: 'Welcome to my portfolio! I build beautiful, high-performance web applications.',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error("Database query failed inside getOrCreateUser:", error);
    throw new Error("Database operation failed in getOrCreateUser.", { cause: error });
  }
}

export async function getUserProfileByUid(uid: string) {
  try {
    const result = await db.select().from(users).where(eq(users.uid, uid));
    return result[0] || null;
  } catch (error) {
    console.error("Database query failed inside getUserProfileByUid:", error);
    throw new Error("Database operation failed in getUserProfileByUid.", { cause: error });
  }
}

export async function getPublicProfile() {
  try {
    // Return the first user in the database as the "portfolio owner"
    const result = await db.select().from(users).limit(1);
    return result[0] || null;
  } catch (error) {
    console.error("Database query failed inside getPublicProfile:", error);
    throw new Error("Database operation failed in getPublicProfile.", { cause: error });
  }
}

export async function updateUserProfile(uid: string, updateData: { name?: string; title?: string; bio?: string }) {
  try {
    const result = await db.update(users)
      .set(updateData)
      .where(eq(users.uid, uid))
      .returning();
    return result[0];
  } catch (error) {
    console.error("Database query failed inside updateUserProfile:", error);
    throw new Error("Database operation failed in updateUserProfile.", { cause: error });
  }
}
