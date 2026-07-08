import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp, boolean } from 'drizzle-orm/pg-core';

// 1. Users table (Admin/Owners of the portfolio)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  name: text('name'),
  bio: text('bio'),
  title: text('title'), // e.g., "Full Stack Engineer"
  createdAt: timestamp('created_at').defaultNow(),
});

// 2. Projects table
export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url'),
  githubUrl: text('github_url'),
  liveUrl: text('live_url'),
  tags: text('tags').notNull(), // Comma-separated list of tags
  featured: boolean('featured').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// 3. Skills table
export const skills = pgTable('skills', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  name: text('name').notNull(),
  category: text('category').notNull(), // e.g., "Frontend", "Backend", "Tools", etc.
  proficiency: integer('proficiency').default(80).notNull(), // 0 to 100 percentage
  createdAt: timestamp('created_at').defaultNow(),
});

// 4. Contact messages table (from visitors, doesn't require authenticated user_id)
export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  subject: text('subject'),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define Relationships
export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects),
  skills: many(skills),
}));

export const projectsRelations = relations(projects, ({ one }) => ({
  owner: one(users, {
    fields: [projects.userId],
    references: [users.id],
  }),
}));

export const skillsRelations = relations(skills, ({ one }) => ({
  owner: one(users, {
    fields: [skills.userId],
    references: [users.id],
  }),
}));
