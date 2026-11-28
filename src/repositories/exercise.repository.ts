import { db } from '@/db'
import { exercises } from '@/db/schema'
import { eq } from 'drizzle-orm'

export type Exercise = typeof exercises.$inferSelect
export type NewExercise = typeof exercises.$inferInsert

export type ExerciseInput = Pick<NewExercise, 'name' | 'muscleGroup'>

class ExerciseRepository {
	getAll() {
		return db.select().from(exercises)
	}

	async create(data: NewExercise) {
		return await db.insert(exercises).values(data)
	}

	async update(id: number, data: ExerciseInput) {
		await db.update(exercises).set(data).where(eq(exercises.id, id))
	}

	async delete(id: number) {
		await db.delete(exercises).where(eq(exercises.id, id))
	}
}

export const exerciseRepository = new ExerciseRepository()
