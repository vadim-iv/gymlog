import { colors } from '@/constants/theme'
import { useExercises } from '@/hooks/use-exercises'
import { useWorkout } from '@/hooks/use-workout'
import { Exercise } from '@/repositories/exercise.repository'
import { WorkoutInput } from '@/repositories/workout.repository'
import { router } from 'expo-router'
import { useRef, useState } from 'react'
import {
	Alert,
	KeyboardAvoidingView,
	Platform,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Ionicons from '@expo/vector-icons/Ionicons'
import { ExercisePicker } from '@/components/workout/exercise-picker';

type DraftSet = {
	id: number
	weight: string
	reps: string
}

type DraftExercise = {
	id: number
	exercise: Exercise
	sets: DraftSet[]
}

export default function NewWorkoutScreen() {
	const { exercises } = useExercises()
	const { saveWorkout, isSaving } = useWorkout()

	const [name, setName] = useState('')
	const [items, setItems] = useState<DraftExercise[]>([])
	const [pickerVisible, setPickerVisible] = useState(false)

	const nextId = useRef(0)

	function createSet(): DraftSet {
		return {
			id: ++nextId.current,
			weight: '',
			reps: ''
		}
	}

	function addExercise(exercise: Exercise) {
		if (items.some((item) => item.exercise.id === exercise.id)) {
			Alert.alert('Already added', 'This exercise is already in the workout.')
			return
		}

		setItems((current) => [
			...current,
			{
				id: ++nextId.current,
				exercise,
				sets: [createSet()]
			}
		])

		setPickerVisible(false)
	}

	function addSet(itemId: number) {
		setItems((current) =>
			current.map((item) => {
				if (item.id === itemId) {
					return {
						...item,
						sets: [...item.sets, createSet()]
					}
				}
				return item
			})
		)
	}

	function updateSet(itemId: number, setId: number, field: 'weight' | 'reps', value: string) {
		setItems((current) =>
			current.map((item) =>
				item.id === itemId
					? {
							...item,
							sets: item.sets.map((set) => (set.id === setId ? { ...set, [field]: value } : set))
						}
					: item
			)
		)
	}

	function removeSet(itemId: number, setId: number) {
		setItems((current) =>
			current.map((item) =>
				item.id === itemId
					? {
							...item,
							sets: item.sets.filter((set) => set.id !== setId)
						}
					: item
			)
		)
	}

	function removeExercise(itemId: number) {
		setItems((current) => current.filter((item) => item.id !== itemId))
	}

	async function finishWorkout() {
		if (isSaving) return

		if (!name.trim() || items.length === 0) {
			Alert.alert('Incomplete workout', 'Enter a name and add exercises.')
			return
		}

		if (items.some((item) => item.sets.length === 0)) {
			Alert.alert('Missing sets', 'Each exercise needs at least one set.')
			return
		}

		const data: WorkoutInput = {
			name: name.trim(),
			exercises: items.map((item) => ({
				exerciseId: item.exercise.id,
				sets: item.sets.map((set) => ({
					weight: Number(set.weight.replace(',', '.')),
					reps: Number(set.reps)
				}))
			}))
		}

		const invalid = items.some((item) =>
			item.sets.some(
				(set) =>
					set.weight.trim() === '' ||
					set.reps.trim() === '' ||
					!Number.isFinite(Number(set.weight.replace(',', '.'))) ||
					Number(set.weight.replace(',', '.')) < 0 ||
					!Number.isFinite(Number(set.reps)) ||
					Number(set.reps) <= 0
			)
		)

		if (invalid) {
			Alert.alert('Invalid sets', 'Enter a valid weight and a positive whole number of reps.')
			return
		}

		try {
			await saveWorkout(data)
			router.replace('/history')
		} catch (error) {
			Alert.alert('Save failed', error instanceof Error ? error.message : 'Unknown error')
		}
	}

	return (
		<SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
			<KeyboardAvoidingView
				style={styles.flex}
				behavior={Platform.OS === 'ios' ? 'padding' : undefined}
				keyboardVerticalOffset={90}
			>
				<ScrollView
					style={styles.flex}
					contentContainerStyle={styles.content}
					keyboardShouldPersistTaps='handled'
				>
					<Text style={styles.label}>WORKOUT NAME</Text>

					<TextInput
						style={styles.nameInput}
						placeholder='e.g. Push Day'
						value={name}
						onChangeText={setName}
						placeholderTextColor={colors.textSecondary}
						keyboardAppearance='dark'
						maxLength={50}
					/>

					{items.map((item) => (
						<View key={item.id} style={styles.card}>
							<View style={styles.cardHeader}>
								<View style={styles.flex}>
									<Text style={styles.exerciseName}>{item.exercise.name}</Text>
									<Text style={styles.group}>{item.exercise.muscleGroup}</Text>
								</View>

								<Pressable onPress={() => removeExercise(item.id)} disabled={isSaving} hitSlop={10}>
									<Ionicons name='close' size={22} color={colors.textSecondary} />
								</Pressable>
							</View>

							<View style={styles.setHeader}>
								<Text style={styles.setNumber}>SET</Text>
								<Text style={styles.columnLabel}>KG</Text>
								<Text style={styles.columnLabel}>REPS</Text>
								<View style={styles.removeSlot} />
							</View>

							{item.sets.map((set, index) => (
								<View key={set.id} style={styles.setRow}>
									<Text style={styles.setNumber}>{index + 1}</Text>

									<TextInput
										style={styles.setInput}
										value={set.weight}
										onChangeText={(value) => updateSet(item.id, set.id, 'weight', value)}
										placeholder='0'
										placeholderTextColor={colors.textSecondary}
										keyboardType='decimal-pad'
										keyboardAppearance='dark'
										editable={!isSaving}
									/>

									<TextInput
										style={styles.setInput}
										value={set.reps}
										onChangeText={(value) => updateSet(item.id, set.id, 'reps', value)}
										placeholder='0'
										placeholderTextColor={colors.textSecondary}
										keyboardType='number-pad'
										keyboardAppearance='dark'
										editable={!isSaving}
									/>

									<Pressable
										style={styles.removeSlot}
										onPress={() => removeSet(item.id, set.id)}
										disabled={isSaving}
										hitSlop={8}
									>
										<Ionicons name='remove-circle-outline' size={21} color={colors.textSecondary} />
									</Pressable>
								</View>
							))}

							<Pressable style={styles.addSet} onPress={() => addSet(item.id)} disabled={isSaving}>
								<Text style={styles.addSetText}>+ Add Set</Text>
							</Pressable>
						</View>
					))}

					<Pressable
						style={styles.addExercise}
						onPress={() => setPickerVisible(true)}
						disabled={isSaving}
					>
						<Ionicons name='add-circle-outline' size={20} color={colors.primary} />
						<Text style={styles.addExerciseText}>Add Exercise</Text>
					</Pressable>

					<Pressable
						style={[styles.finish, isSaving && styles.disabled]}
						onPress={finishWorkout}
						disabled={isSaving}
					>
						<Text style={styles.finishText}>{isSaving ? 'Saving...' : 'Finish Workout'}</Text>
					</Pressable>
				</ScrollView>
			</KeyboardAvoidingView>

			<ExercisePicker
				visible={pickerVisible}
				exercises={exercises.filter(
					(exercise) => !items.some((item) => item.exercise.id === exercise.id)
				)}
				onSelect={addExercise}
				onClose={() => setPickerVisible(false)}
			/>
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background
	},
	flex: {
		flex: 1
	},
	content: {
		padding: 20,
		paddingBottom: 48,
		gap: 16
	},
	label: {
		color: colors.textSecondary,
		fontSize: 12,
		fontWeight: '700',
		letterSpacing: 1
	},
	nameInput: {
		backgroundColor: colors.surface,
		color: colors.text,
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 14,
		padding: 16,
		fontSize: 17
	},
	card: {
		backgroundColor: colors.surface,
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 20,
		padding: 16,
		gap: 14
	},
	cardHeader: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between'
	},
	exerciseName: {
		color: colors.text,
		fontSize: 18,
		fontWeight: '700'
	},
	group: {
		color: colors.textSecondary,
		fontSize: 13,
		marginTop: 4
	},
	setHeader: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 8
	},
	setRow: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 8
	},
	setNumber: {
		color: colors.primary,
		width: 36,
		textAlign: 'center',
		fontWeight: '600'
	},
	columnLabel: {
		flex: 1,
		color: colors.textSecondary,
		fontSize: 12,
		textAlign: 'center'
	},
	setInput: {
		flex: 1,
		minWidth: 0,
		backgroundColor: colors.background,
		color: colors.text,
		borderRadius: 10,
		paddingVertical: 10,
		paddingHorizontal: 6,
		textAlign: 'center',
		fontSize: 16
	},
	removeSlot: {
		width: 26,
		alignItems: 'center'
	},
	addSet: {
		paddingVertical: 10,
		alignItems: 'center'
	},
	addSetText: {
		color: colors.primary,
		fontWeight: '600'
	},
	addExercise: {
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 16,
		padding: 18,
		flexDirection: 'row',
		justifyContent: 'center',
		alignItems: 'center',
		gap: 8
	},
	addExerciseText: {
		color: colors.primary,
		fontSize: 15,
		fontWeight: '600'
	},
	finish: {
		backgroundColor: colors.primary,
		borderRadius: 14,
		padding: 18,
		alignItems: 'center'
	},
	finishText: {
		color: colors.background,
		fontSize: 16,
		fontWeight: '700'
	},
	disabled: {
		opacity: 0.5
	}
})
