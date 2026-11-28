import { exerciseRepository } from '@/repositories/exercise.repository'
import { useLiveQuery } from 'drizzle-orm/expo-sqlite'

export function useExercises() {
	const { data: exercises, error } = useLiveQuery(exerciseRepository.getAll())
	return {
		exercises,
		error,
		addExercise: exerciseRepository.create,
		updateExercise: exerciseRepository.update,
		deleteExercise: exerciseRepository.delete
	}
}
