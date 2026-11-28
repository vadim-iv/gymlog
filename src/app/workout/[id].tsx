import { colors } from '@/constants/theme'
import { useWorkoutDetails } from '@/hooks/use-workout-details'
import { useLocalSearchParams } from 'expo-router'
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function WorkoutDetailsScreen() {
	const { id } = useLocalSearchParams<{ id: string }>()
	const workoutId = Number(id)

	const { workout, isLoading, error } = useWorkoutDetails(workoutId)

	if (isLoading) {
		return (
			<View style={styles.center}>
				<ActivityIndicator color={colors.primary} />
			</View>
		)
	}

	if (error || !workout) {
		return (
			<View style={styles.center}>
				<Text style={styles.error}>{error ?? 'Workout not found'}</Text>
			</View>
		)
	}

	const totalSets = workout.exercises.reduce((total, exercise) => total + exercise.sets.length, 0)

	const formattedDate = new Date(workout.date).toLocaleDateString('en-GB', {
		day: 'numeric',
		month: 'long',
		year: 'numeric'
	})

	return (
		<SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
			<ScrollView contentContainerStyle={styles.content}>
				<Text style={styles.title}>{workout.name}</Text>
				<Text style={styles.date}>{formattedDate}</Text>

				<View style={styles.stats}>
					<View style={styles.statCard}>
						<Text style={styles.statValue}>{workout.exercises.length}</Text>
						<Text style={styles.statLabel}>EXERCISES</Text>
					</View>

					<View style={styles.statCard}>
						<Text style={styles.statValue}>{totalSets}</Text>
						<Text style={styles.statLabel}>TOTAL SETS</Text>
					</View>
				</View>

				<Text style={styles.sectionTitle}>Exercises</Text>

				{workout.exercises.map((exercise) => (
					<View key={exercise.id} style={styles.card}>
						<Text style={styles.exerciseName}>{exercise.name}</Text>
						<Text style={styles.muscleGroup}>{exercise.muscleGroup}</Text>

						<View style={styles.tableHeader}>
							<Text style={styles.setColumn}>SET</Text>
							<Text style={styles.valueColumn}>KG</Text>
							<Text style={styles.valueColumn}>REPS</Text>
						</View>

						{exercise.sets.map((set) => (
							<View key={set.id} style={styles.setRow}>
								<View style={styles.setCell}>
									<Text style={styles.setNumber}>{set.setNumber}</Text>
								</View>
								<View style={styles.valueCell}>
									<Text style={styles.value}>{set.weight}</Text>
								</View>
								<View style={styles.valueCell}>
									<Text style={styles.value}>{set.reps}</Text>
								</View>
							</View>
						))}
					</View>
				))}
			</ScrollView>
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background
	},
	center: {
		flex: 1,
		backgroundColor: colors.background,
		alignItems: 'center',
		justifyContent: 'center',
		padding: 24
	},
	error: {
		color: '#FF6B6B',
		fontSize: 16,
		textAlign: 'center'
	},
	content: {
		padding: 20,
		paddingBottom: 48,
		gap: 12
	},
	title: {
		color: colors.text,
		fontSize: 32,
		fontWeight: '700'
	},
	date: {
		color: colors.textSecondary,
		fontSize: 14
	},
	stats: {
		flexDirection: 'row',
		gap: 12,
		marginTop: 16,
		marginBottom: 14
	},
	statCard: {
		flex: 1,
		backgroundColor: colors.surface,
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 18,
		padding: 18,
		gap: 8
	},
	statValue: {
		color: colors.primary,
		fontSize: 28,
		fontWeight: '700'
	},
	statLabel: {
		color: colors.textSecondary,
		fontSize: 11,
		fontWeight: '600'
	},
	sectionTitle: {
		color: colors.text,
		fontSize: 18,
		fontWeight: '700',
		marginBottom: 4
	},
	card: {
		backgroundColor: colors.surface,
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 20,
		padding: 16,
		gap: 12
	},
	exerciseName: {
		color: colors.text,
		fontSize: 18,
		fontWeight: '700'
	},
	muscleGroup: {
		color: colors.textSecondary,
		fontSize: 13,
		marginTop: -6
	},
	tableHeader: {
		flexDirection: 'row',
		gap: 8,
		marginTop: 8
	},
	setRow: {
		flexDirection: 'row',
		gap: 8
	},
	setColumn: {
		width: 48,
		textAlign: 'center',
		color: colors.textSecondary,
		fontSize: 12
	},
	valueColumn: {
		flex: 1,
		textAlign: 'center',
		color: colors.textSecondary,
		fontSize: 12
	},
	setCell: {
		width: 48,
		backgroundColor: colors.background,
		borderRadius: 10,
		padding: 12,
		alignItems: 'center'
	},
	valueCell: {
		flex: 1,
		backgroundColor: colors.background,
		borderRadius: 10,
		padding: 12,
		alignItems: 'center'
	},
	setNumber: {
		color: colors.primary,
		fontWeight: '700'
	},
	value: {
		color: colors.text,
		fontWeight: '600'
	}
})
