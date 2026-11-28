import { useMemo } from 'react'

import { useWorkoutHistory } from '@/hooks/use-workout-history'

export function useDashboard() {
	const { workouts, error } = useWorkoutHistory()

	const stats = useMemo(() => {
		const totalSets = workouts.reduce((sum, workout) => sum + workout.setCount, 0)

		return {
			totalWorkouts: workouts.length,
			totalSets,
			lastWorkout: workouts[0] ?? null
		}
	}, [workouts])

	return {
		...stats,
		error
	}
}
