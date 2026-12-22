import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { db } from '../db/connection.ts';
import { habits, entries, habitTags, tags } from '../db/schema.ts';
import { eq, and, desc, inArray } from 'drizzle-orm';

export const createHabit = async(
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const { name, description, frequency, targetCount, tagIds } = req.body;

    const userId = req.user!.id

    const result = await db.transaction(async (tx) => {
      const [newHabit] = await tx.insert(habits).values({
        userId: userId,
        name,
        description,
        frequency,
        targetCount,
      }).
      returning();

      if (tagIds && tagIds.length > 0) {
        const habitTagValues = tagIds.map((tagId: string) => ({
          habitId: newHabit.id,
          tagId,
        }));

        await  tx.insert(habitTags).values(habitTagValues);
      }

      return newHabit;
    });

    res.status(201).json({
      message: 'Habit created',
      habit: result,
    });
  } catch (e) {
    console.error('Create habit error', e);
    res.status(500).json({ error: 'Failed to create habit' });
  }
}

export const getUserHabits = async (
  req: AuthenticatedRequest, 
  res: Response
) => {
  try {
    const userId = req.user!.id;

    const userHabitsWithTags = await db.query.habits.findMany({
      where: eq(habits.userId, userId),
      // this is join
      with: {
        habitTags: {
          with: {
            tag: true,
          },
        },
      },
      orderBy: [desc(habits.createdAt)],
    });

    // this is shapgeetti and it's the best to do the transformation on a database level
    // we flatten it here
    // we can do this with the db with materialize view or some type of transform, or maybe even better query
    const habitsWithTags = userHabitsWithTags.map((habit) => ({
      ...habit,
      tags: habit.habitTags.map((ht) => ht.tag),
      habitTags: undefined,
    }));

    res.json({
      habits: habitsWithTags,
    });
  } catch (e) {
    console.error('Get habits error', e);
    res.status(500).json({ error: 'Failed to fetch habits' });
  }
}

export const updateHabit = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id;
    const userId = req.user!.id;
    const { tagIds, ...updates } = req.body;

    const result = await db.transaction(async (tx) => {
      const [updatedHabit] = await tx.update(habits).set({
        ...updates,
        updatedAt: new Date(),
      }).
      where(and(eq(habits.id, id), eq(habits.userId, userId)))
      .returning(); // if we don't have the second part anybody could have updated
      // any habit just by knowing the id, big security flaw

      if (!updatedHabit) {
        return res.status(401).end();
      }

      if (tagIds !== undefined) {
        await tx.delete(habitTags).where(eq(habitTags.habitId, id));

        if (tagIds.length > 0){
          const habitTagValues = tagIds.map((tagId: string) => ({
            habitId: id,
            tagId,
          }));

          await tx.insert(habitTags).values(habitTagValues);
        }
      }

      return updatedHabit;
    });

    res.json({ message: 'Habit was updated', habit: result });
  } catch (e) {
    console.error('Update habit error', e);
    res.status(500).json({ error: 'Failed to update habit' });
  }
}