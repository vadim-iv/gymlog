import { workoutRepository } from '@/repositories/workout.repository'
import { useLiveQuery } from 'drizzle-orm/expo-sqlite'

export function useWorkoutHistory() {
	const { data, error } = useLiveQuery(workoutRepository.getAll())

	return {
        workouts: data,
        error,
        deleteWorkout: (id: number) => workoutRepository.remove(id)
    }
}
