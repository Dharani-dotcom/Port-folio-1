import { db } from './index.ts';
import { users, projects, skills } from './schema.ts';
import { getPublicProfile } from './users.ts';

export async function seedIfEmpty() {
  try {
    const existingProfile = await getPublicProfile();
    if (existingProfile) {
      console.log('Database already seeded. Skipping initial seeding.');
      return;
    }

    console.log('Database is empty. Initiating professional seed data...');

    // 1. Seed default user
    const [insertedUser] = await db.insert(users)
      .values({
        uid: 'default-owner-uid-placeholder',
        email: 'bharathidharani52@gmail.com',
        name: 'Dharani Bharathi',
        title: 'Full-Stack Developer & IT Specialist',
        bio: 'I am a 19-year-old IT developer studying at SRM Trichy. I have successfully built and deployed multiple robust IT projects, specializing in scalable web systems, dynamic UI designs, and database integrations.',
      })
      .returning();

    console.log(`Successfully seeded user: ${insertedUser.name}`);

    // 2. Seed projects
    await db.insert(projects).values([
      {
        userId: insertedUser.id,
        title: 'Quantum Task Manager',
        description: 'A real-time collaborative task management platform featuring rich drag-and-drop boards, automated workflow triggers, and customizable productivity analytics.',
        imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=60',
        githubUrl: 'https://github.com/example/quantum-tasks',
        liveUrl: 'https://example.com/quantum-tasks',
        tags: 'React, Node.js, Express, PostgreSQL, Socket.io',
        featured: true,
      },
      {
        userId: insertedUser.id,
        title: 'Aura Eco-Commerce',
        description: 'A high-performance sustainable e-commerce platform with dynamic price recommendations, live inventory checks, custom carbon footprint reports, and Stripe API checkouts.',
        imageUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=60',
        githubUrl: 'https://github.com/example/aura-eco',
        liveUrl: 'https://example.com/aura-eco',
        tags: 'TypeScript, React, TailwindCSS, Drizzle ORM, Stripe',
        featured: true,
      },
      {
        userId: insertedUser.id,
        title: 'Zeta Analytics Engine',
        description: 'A high-throughput telemetry service designed to ingest, process, and render millions of data points per second, utilizing optimized caching and D3 visual dashboards.',
        imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=60',
        githubUrl: 'https://github.com/example/zeta-analytics',
        liveUrl: 'https://example.com/zeta-analytics',
        tags: 'Node.js, Express, D3.js, Redis, TimescaleDB',
        featured: false,
      },
    ]);

    console.log('Successfully seeded showcase projects.');

    // 3. Seed skills
    await db.insert(skills).values([
      {
        userId: insertedUser.id,
        name: 'React & Next.js',
        category: 'Frontend',
        proficiency: 95,
      },
      {
        userId: insertedUser.id,
        name: 'Tailwind CSS & Motion',
        category: 'Frontend',
        proficiency: 92,
      },
      {
        userId: insertedUser.id,
        name: 'Node.js & Express',
        category: 'Backend',
        proficiency: 90,
      },
      {
        userId: insertedUser.id,
        name: 'PostgreSQL & Drizzle ORM',
        category: 'Backend',
        proficiency: 88,
      },
      {
        userId: insertedUser.id,
        name: 'Docker & Cloud Run',
        category: 'DevOps',
        proficiency: 82,
      },
      {
        userId: insertedUser.id,
        name: 'TypeScript',
        category: 'Languages',
        proficiency: 94,
      },
    ]);

    console.log('Successfully seeded professional skills.');
    console.log('Initial database seeding complete.');
  } catch (error) {
    console.error('Failed to run initial database seeding:', error);
  }
}
