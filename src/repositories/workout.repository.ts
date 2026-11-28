import { db } from '@/db'

import { workouts, workoutExercises, workoutSets, exercises } from '@/db/schema'
import { asc, count, countDistinct, desc, eq } from 'drizzle-orm'

export type WorkoutInput = {
	name: string
	exercises: {
		exerciseId: number
		sets: {
			weight: number
			reps: number
		}[]
	}[]
}

class WorkoutRepository {
	getAll() {
		return db
			.select({
				id: workouts.id,
				name: workouts.name,
				date: workouts.date,
				exerciseCount: countDistinct(workoutExercises.id),
				setCount: count(workoutSets.id)
			})
			.from(workouts)
			.leftJoin(workoutExercises, eq(workouts.id, workoutExercises.workoutId))
			.leftJoin(workoutSets, eq(workoutExercises.id, workoutSets.workoutExerciseId))
			.groupBy(workouts.id)
			.orderBy(desc(workouts.date), desc(workouts.id))
	}

	async remove(id: number) {
		await db.delete(workouts).where(eq(workouts.id, id))
	}

	create(data: WorkoutInput) {
		if (!data.name.trim()) {
			throw new Error('Workout name is required')
		}

		if (
			data.exercises.length === 0 ||
			data.exercises.some(
				(exercise) =>
					exercise.sets.length === 0 ||
					exercise.sets.some(
						(set) =>
							!Number.isFinite(set.weight) ||
							set.weight < 0 ||
							!Number.isInteger(set.reps) ||
							set.reps <= 0
					)
			)
		) {
			throw new Error('Invalid workout data')
		}

		return db.transaction((tx) => {
			// Create workout
			const workout = tx
				.insert(workouts)
				.values({
					name: data.name.trim(),
					date: new Date().toISOString()
				})
				.returning({ id: workouts.id })
				.get()

			// Add exercises
			data.exercises.forEach((exercise, index) => {
				const workoutExercise = tx
					.insert(workoutExercises)
					.values({
						workoutId: workout.id,
						exerciseId: exercise.exerciseId,
						position: index
					})
					.returning({ id: workoutExercises.id })
					.get()

				// Add sets for the current exercise
				tx.insert(workoutSets)
					.values(
						exercise.sets.map((set, setIndex) => ({
							workoutExerciseId: workoutExercise.id,
							setNumber: setIndex + 1,
							weight: set.weight,
							reps: set.reps
						}))
					)
					.run()
			})

			return workout.id
		})
	}

	getById(id: number) {
		const workout = db.select().from(workouts).where(eq(workouts.id, id)).get()

		if (!workout) {
			return null
		}

		const rows = db
			.select({
				workoutExerciseId: workoutExercises.id,
				exerciseId: exercises.id,
				exerciseName: exercises.name,
				muscleGroup: exercises.muscleGroup,
				setId: workoutSets.id,
				setNumber: workoutSets.setNumber,
				weight: workoutSets.weight,
				reps: workoutSets.reps
			})
			.from(workoutExercises)
			.innerJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
			.leftJoin(workoutSets, eq(workoutExercises.id, workoutSets.workoutExerciseId))
			.where(eq(workoutExercises.workoutId, id))
			.orderBy(asc(workoutExercises.position), asc(workoutSets.setNumber))
			.all()

		const exerciseMap = new Map<
			number,
			{
				id: number
				exerciseId: number
				name: string
				muscleGroup: string
				sets: {
					id: number
					setNumber: number
					weight: number
					reps: number
				}[]
			}
		>()

		for (const row of rows) {
			let exercise = exerciseMap.get(row.workoutExerciseId)

			if (!exercise) {
				exercise = {
					id: row.workoutExerciseId,
					exerciseId: row.exerciseId,
					name: row.exerciseName,
					muscleGroup: row.muscleGroup,
					sets: []
				}
				exerciseMap.set(row.workoutExerciseId, exercise)
			}

			if (row.setId !== null) {
				exercise.sets.push({
					id: row.setId,
					setNumber: row.setNumber!,
					weight: row.weight!,
					reps: row.reps!
				})
			}
		}

		return {
			...workout,
			exercises: Array.from(exerciseMap.values())
		}
	}
}

export const workoutRepository = new WorkoutRepository()
