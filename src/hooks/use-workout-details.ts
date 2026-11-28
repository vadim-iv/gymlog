import { workoutRepository } from '@/repositories/workout.repository'
import { useEffect, useState } from 'react'

type WorkoutDetails = NonNullable<ReturnType<typeof workoutRepository.getById>>

export function useWorkoutDetails(id: number) {
	const [workout, setWorkout] = useState<WorkoutDetails | null>(null)
	const [isLoading, setIsLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		setIsLoading(true)
		setError(null)

		if (!Number.isSafeInteger(id) || id <= 0) {
			setWorkout(null)
			setError('Invalid workout ID')
			setIsLoading(false)
			return
		}

		try {
			const result = workoutRepository.getById(id)
			setWorkout(result)
		} catch (err) {
			setWorkout(null)
			setError(err instanceof Error ? err.message : 'Could not load workout')
		} finally {
			setIsLoading(false)
		}
	}, [id])

	return { workout, isLoading, error }
}
