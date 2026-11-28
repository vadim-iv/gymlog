import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const exercises = sqliteTable('exercises', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	muscleGroup: text('muscle_group').notNull()
})

export const workouts = sqliteTable('workouts', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	date: text('date').notNull()
})

export const workoutExercises = sqliteTable('workout_exercises', {
	id: integer('id').primaryKey({ autoIncrement: true }),

	workoutId: integer('workout_id')
		.notNull()
		.references(() => workouts.id, {
			onDelete: 'cascade'
		}),

	exerciseId: integer('exercise_id')
		.notNull()
		.references(() => exercises.id, {
			onDelete: 'restrict'
		}),

	position: integer('position').notNull()
})

export const workoutSets = sqliteTable('workout_sets', {
	id: integer('id').primaryKey({ autoIncrement: true }),

	workoutExerciseId: integer('workout_exercise_id')
		.notNull()
		.references(() => workoutExercises.id, {
			onDelete: 'cascade'
		}),

	setNumber: integer('set_number').notNull(),
	weight: real('weight').notNull(),
	reps: integer('reps').notNull()
})
