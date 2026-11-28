import { colors } from '@/constants/theme'
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useWorkoutHistory } from '@/hooks/use-workout-history'
import { useState } from 'react'
import { useRouter } from 'expo-router'

type Workout = ReturnType<typeof useWorkoutHistory>['workouts'][number]

export default function HistoryScreen() {
	const router = useRouter()

	const { workouts, error, deleteWorkout } = useWorkoutHistory()
	const [deletingId, setDeletingId] = useState<number | null>(null)

	const totalSets = workouts.reduce((total, workout) => total + workout.setCount, 0)

	function confirmDelete(workout: Workout) {
		Alert.alert('Delete workout?', `Delete "${workout.name}" and all its sets?`, [
			{ text: 'Cancel', style: 'cancel' },
			{
				text: 'Delete',
				style: 'destructive',
				onPress: async () => {
					try {
						setDeletingId(workout.id)
						await deleteWorkout(workout.id)
					} catch (error) {
						console.error('Error deleting workout:', error)
						Alert.alert('Error', 'Could not delete workout. Please try again.')
					} finally {
						setDeletingId(null)
					}
				}
			}
		])
	}

	function formatDate(date: string) {
		return new Date(date).toLocaleDateString('en-GB', {
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		})
	}

	return (
		<SafeAreaView style={styles.container}>
			<FlatList
				data={workouts}
				keyExtractor={(item) => String(item.id)}
				contentContainerStyle={styles.list}
				ListHeaderComponent={
					<View>
						<Text style={styles.title}>History</Text>
						<Text style={styles.subtitle}>Your workout journey</Text>

						<View style={styles.stats}>
							<View style={styles.statCard}>
								<Text style={styles.statValue}>{workouts.length}</Text>
								<Text style={styles.statLabel}>TOTAL WORKOUTS</Text>
							</View>

							<View style={styles.statCard}>
								<Text style={styles.statValue}>{totalSets}</Text>
								<Text style={styles.statLabel}>TOTAL SETS</Text>
							</View>
						</View>

						<Text style={styles.sectionTitle}>Recent Workouts</Text>

						{error ? (
							<Text style={styles.error}>Could not load workouts: {error.message}</Text>
						) : null}
					</View>
				}
				renderItem={({ item }) => (
					<Pressable
						style={styles.card}
						onPress={() =>
							router.push({
								pathname: '/workout/[id]',
								params: { id: String(item.id) }
							})
						}
					>
						<View style={styles.cardHeader}>
							<Text style={styles.workoutName}>{item.name}</Text>
							<Pressable
								onPress={() => confirmDelete(item)}
								disabled={deletingId !== null}
								hitSlop={12}
							>
								<Ionicons name='trash-outline' size={20} color={colors.textSecondary} />
							</Pressable>
						</View>

						<Text style={styles.date}>{formatDate(item.date)}</Text>

						<View style={styles.details}>
							<View style={styles.detail}>
								<Ionicons name='barbell-outline' size={17} color={colors.primary} />
								<Text style={styles.detailText}>{item.exerciseCount} exercises</Text>
							</View>

							<View style={styles.detail}>
								<Ionicons name='layers-outline' size={17} color={colors.textSecondary} />
								<Text style={styles.detailText}>{item.setCount} sets</Text>
							</View>
						</View>
					</Pressable>
				)}
				ListEmptyComponent={
					!error ? (
						<View style={styles.empty}>
							<Ionicons name='barbell-outline' size={42} color={colors.textSecondary} />
							<Text style={styles.emptyTitle}>No workouts yet</Text>
							<Text style={styles.emptyText}>Complete your first workout to see it here.</Text>
						</View>
					) : undefined
				}
			/>
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background
	},
	list: {
		padding: 20,
		paddingBottom: 40,
		gap: 12,
		flexGrow: 1
	},
	title: {
		color: colors.text,
		fontSize: 32,
		fontWeight: '700',
		marginTop: 12
	},
	subtitle: {
		color: colors.textSecondary,
		fontSize: 14,
		marginTop: 6
	},
	stats: {
		flexDirection: 'row',
		gap: 12,
		marginTop: 28,
		marginBottom: 28
	},
	statCard: {
		flex: 1,
		backgroundColor: colors.surface,
		borderColor: colors.border,
		borderWidth: 1,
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
		marginBottom: 16
	},
	card: {
		backgroundColor: colors.surface,
		borderColor: colors.border,
		borderWidth: 1,
		borderRadius: 18,
		padding: 18,
		gap: 12
	},
	cardHeader: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between'
	},
	workoutName: {
		color: colors.text,
		fontSize: 18,
		fontWeight: '700',
		flex: 1,
		marginRight: 12
	},
	date: {
		color: colors.textSecondary,
		fontSize: 13
	},
	details: {
		flexDirection: 'row',
		gap: 20,
		marginTop: 4
	},
	detail: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6
	},
	detailText: {
		color: colors.textSecondary,
		fontSize: 13
	},
	empty: {
		alignItems: 'center',
		gap: 12,
		marginTop: 70,
		paddingHorizontal: 20
	},
	emptyTitle: {
		color: colors.text,
		fontSize: 18,
		fontWeight: '700'
	},
	emptyText: {
		color: colors.textSecondary,
		fontSize: 14,
		textAlign: 'center'
	},
	error: {
		color: '#FF6B6B',
		fontSize: 14
	}
})
