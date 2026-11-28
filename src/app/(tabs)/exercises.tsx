import { useMemo, useState } from 'react'
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Ionicons from '@expo/vector-icons/Ionicons'

import { colors } from '@/constants/theme'
import { ExerciseForm } from '@/components/exercises/exercise-form'
import { useExercises } from '@/hooks/use-exercises'
import type { Exercise, ExerciseInput } from '@/repositories/exercise.repository'

export default function ExercisesScreen() {
	const { exercises, error, addExercise, updateExercise, deleteExercise } = useExercises()

	const [search, setSearch] = useState('')
	const [selectedGroup, setSelectedGroup] = useState('All')
	const [editingExercise, setEditingExercise] = useState<Exercise | null>(null)
	const [formVisible, setFormVisible] = useState(false)
	const [saving, setSaving] = useState(false)

	const groups = useMemo(() => ['All', 'Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core'], [])

	const filteredExercises = useMemo(() => {
		return exercises.filter((exercise) => {
			const matchesSearch = exercise.name.toLowerCase().includes(search.trim().toLowerCase())

			const matchesGroup = selectedGroup === 'All' || exercise.muscleGroup === selectedGroup

			return matchesSearch && matchesGroup
		})
	}, [exercises, search, selectedGroup])

	function openCreate() {
		setEditingExercise(null)
		setFormVisible(true)
	}

	function openEdit(exercise: Exercise) {
		setEditingExercise(exercise)
		setFormVisible(true)
	}

	async function handleSave(data: ExerciseInput) {
		if (saving) return

		try {
			setSaving(true)

			if (editingExercise) {
				await updateExercise(editingExercise.id, data)
			} else {
				await addExercise(data)
			}

			setFormVisible(false)
			setEditingExercise(null)
		} catch (error) {
			console.error(error)
			Alert.alert('Error', 'Could not save exercise.')
		} finally {
			setSaving(false)
		}
	}

	function confirmDelete(exercise: Exercise) {
		Alert.alert('Delete exercise?', `Are you sure you want to delete "${exercise.name}"?`, [
			{ text: 'Cancel', style: 'cancel' },
			{
				text: 'Delete',
				style: 'destructive',
				onPress: async () => {
					try {
						await deleteExercise(exercise.id)
					} catch (error) {
						console.error(error)
						Alert.alert('Cannot delete exercise', 'This exercise may be used in a workout.')
					}
				}
			}
		])
	}

	function showActions(exercise: Exercise) {
		Alert.alert(exercise.name, 'Choose an action', [
			{ text: 'Edit', onPress: () => openEdit(exercise) },
			{
				text: 'Delete',
				style: 'destructive',
				onPress: () => confirmDelete(exercise)
			},
			{ text: 'Cancel', style: 'cancel' }
		])
	}

	return (
		<SafeAreaView style={styles.container}>
			<View style={styles.header}>
				<View>
					<Text style={styles.title}>Exercises</Text>
					<Text style={styles.subtitle}>{exercises.length} exercises in your library</Text>
				</View>

				<Pressable style={styles.addButton} onPress={openCreate}>
					<Ionicons name='add' color={colors.background} size={26} />
				</Pressable>
			</View>

			<TextInput
				style={styles.search}
				placeholder='Search exercises...'
				placeholderTextColor={colors.textSecondary}
				value={search}
				onChangeText={setSearch}
			/>

			<View style={styles.filters}>
				{groups.map((group) => (
					<Pressable
						key={group}
						onPress={() => setSelectedGroup(group)}
						style={[styles.filter, selectedGroup === group && styles.activeFilter]}
					>
						<Text style={[styles.filterText, selectedGroup === group && styles.activeFilterText]}>
							{group}
						</Text>
					</Pressable>
				))}
			</View>

			{error ? (
				<Text style={styles.error}>Could not load exercises: {error.message}</Text>
			) : (
				<FlatList
					data={filteredExercises}
					keyExtractor={(item) => item.id.toString()}
					contentContainerStyle={styles.list}
					renderItem={({ item }) => (
						<View style={styles.card}>
							<View style={styles.cardInfo}>
								<Text style={styles.exerciseName}>{item.name}</Text>
								<Text style={styles.muscleGroup}>{item.muscleGroup}</Text>
							</View>

							<Pressable onPress={() => showActions(item)} hitSlop={12}>
								<Ionicons name='ellipsis-horizontal' color={colors.textSecondary} size={22} />
							</Pressable>
						</View>
					)}
					ListEmptyComponent={<Text style={styles.empty}>No exercises found.</Text>}
				/>
			)}

			<ExerciseForm
				visible={formVisible}
				exercise={editingExercise}
				saving={saving}
				onClose={() => setFormVisible(false)}
				onSave={handleSave}
			/>
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background,
		paddingHorizontal: 20
	},
	header: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginTop: 20,
		marginBottom: 24
	},
	title: {
		color: colors.text,
		fontSize: 32,
		fontWeight: '700'
	},
	subtitle: {
		color: colors.textSecondary,
		fontSize: 14,
		marginTop: 6
	},
	addButton: {
		backgroundColor: colors.primary,
		width: 46,
		height: 46,
		borderRadius: 15,
		alignItems: 'center',
		justifyContent: 'center'
	},
	search: {
		backgroundColor: colors.surface,
		color: colors.text,
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 14,
		padding: 14,
		fontSize: 15
	},
	filters: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 8,
		marginTop: 16,
		marginBottom: 8
	},
	filter: {
		paddingHorizontal: 14,
		paddingVertical: 9,
		borderRadius: 12,
		borderWidth: 1,
		borderColor: colors.border
	},
	activeFilter: {
		backgroundColor: colors.primary,
		borderColor: colors.primary
	},
	filterText: {
		color: colors.textSecondary,
		fontSize: 13
	},
	activeFilterText: {
		color: colors.background,
		fontWeight: '700'
	},
	list: {
		paddingTop: 14,
		paddingBottom: 36,
		gap: 10,
		flexGrow: 1
	},
	card: {
		backgroundColor: colors.surface,
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 16,
		padding: 18,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between'
	},
	cardInfo: {
		flex: 1,
		paddingRight: 12
	},
	exerciseName: {
		color: colors.text,
		fontSize: 16,
		fontWeight: '600'
	},
	muscleGroup: {
		color: colors.textSecondary,
		fontSize: 13,
		marginTop: 5
	},
	empty: {
		color: colors.textSecondary,
		textAlign: 'center',
		marginTop: 48
	},
	error: {
		color: '#FF6B6B',
		marginTop: 20
	}
})
