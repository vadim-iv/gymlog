import { WorkoutInput, workoutRepository } from '@/repositories/workout.repository'
import { useState } from 'react'

export function useWorkout() {
	const [isSaving, setIsSaving] = useState(false)
	const [error, setError] = useState<string | null>(null)

	async function saveWorkout(data: WorkoutInput) {
		if (isSaving) return null

		setIsSaving(true)
		setError(null)

		try {
			const workoutId = await workoutRepository.create(data)
			return workoutId
		} catch (err) {
			const message = err instanceof Error ? err.message : 'Could not save workout'
			setError(message)
			throw err
		} finally {
			setIsSaving(false)
		}
	}

	return { saveWorkout, isSaving, error }
}
