import { db } from './connection.ts';
import { users, habits, entries, tags, habitTags } from './schema.ts';

const seed = async() => {
  console.log('🌱 Starting the database seed....');

  try {
    // Step 1: Clear existing data (order matters!)
    console.log('Clearing existing data....');
    await db.delete(entries);
    await db.delete(habitTags);
    await db.delete(habits);
    await db.delete(tags);
    await db.delete(users);

    // Step 2: Create foundation data
    console.log('creating demo users....');
    const [demoUser] = await db.insert(users).values({
      email: 'demo@app.com',
      password: 'password',
      firstName: 'demo',
      lastName: 'person',
      username: 'demo',
    }).
    returning();

    // Step 3: Create tags for categorization
    console.log('Creating tags....');
    const [healthTag] = await db
      .insert(tags)
      .values({ name: 'Health', color: '#10B981' })
      .returning();

    const [productivityTag] = await db
      .insert(tags)
      .values({ name: 'Productivity', color: '#3B82F6' })
      .returning();

    // Step 4: Create habits with relationships
    console.log('Creating demo habits....');
    const [exerciseHabit] = await db
      .insert(habits)
      .values({
        userId: demoUser.id,
        name: 'Exercise',
        description: 'Daily workout routine',
        frequency: 'daily',
        targetCount: 1,
      })
      .returning();

    // Step 5: Create many-to-many relationships
    await db.insert(habitTags).values([
      { habitId: exerciseHabit.id, tagId: healthTag.id },
    ]);

    // Step 6: Create historical completion data
    console.log('Adding completion entries....');

    const today = new Date();
    today.setHours(12, 0, 0, 0);

    // Exercise habit - completions for past 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      await db.insert(entries).values({
        habitId: exerciseHabit.id,
        completionDate: date,
      });
    }

    // Step 7: Test relational queries
    console.log('\n🔍 Testing relational queries....');
    const userWithHabits = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.email, 'demo@habittracker.com'),
      with: {
        habits: {
          with: {
            entries: true,
            habitTags: {
              with: { tag: true },
            },
          },
        },
      },
    });

    console.log('✅ Database seeded successfully!');
    console.log('\n📊 Seed Summary:');
    console.log(`- Demo user has ${userWithHabits?.habits.length || 0} habits`);
    console.log('\n🔑 Login Credentials:');
    console.log('Email: demo@habittracker.com');
    console.log('Password: demo123');
  } catch (e) {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  }
}

// this prevents the file to be run directly outside of the terminal
// do not run it immeditaelly if it imported
// we give options to run it from the terminal or import the seed script and run it programmatically
if (import.meta.url === `file://${process.argv[1]}`) { // whether the file is run from the same file seed script, or importet and run from different file
  seed()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

export default seed;