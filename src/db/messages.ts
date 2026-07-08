import { db } from './index.ts';
import { contactMessages } from './schema.ts';
import { eq } from 'drizzle-orm';

export async function createContactMessage(messageData: {
  name: string;
  email: string;
  subject?: string;
  message: string;
}) {
  try {
    const result = await db.insert(contactMessages)
      .values({
        name: messageData.name,
        email: messageData.email,
        subject: messageData.subject || 'General Inquiry',
        message: messageData.message,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error("Database query failed inside createContactMessage:", error);
    throw new Error("Failed to submit contact message.", { cause: error });
  }
}

export async function getAllContactMessages() {
  try {
    return await db.select().from(contactMessages).orderBy(contactMessages.createdAt);
  } catch (error) {
    console.error("Database query failed inside getAllContactMessages:", error);
    throw new Error("Failed to fetch contact messages.", { cause: error });
  }
}

export async function deleteContactMessage(messageId: number) {
  try {
    const result = await db.delete(contactMessages)
      .where(eq(contactMessages.id, messageId))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error("Database query failed inside deleteContactMessage:", error);
    throw new Error("Failed to delete contact message.", { cause: error });
  }
}
