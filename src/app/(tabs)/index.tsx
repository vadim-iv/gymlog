import { colors } from '@/constants/theme'
import { useDashboard } from '@/hooks/use-dashboard'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function HomeScreen() {
	const router = useRouter()

	const { totalWorkouts, totalSets, lastWorkout, error } = useDashboard()

	function formatDate(value: string) {
		return new Date(value).toLocaleDateString('en-GB', {
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		})
	}

	return (
		<SafeAreaView style={styles.container}>
			<ScrollView contentContainerStyle={styles.content}>
				<View style={styles.header}>
					<View style={styles.headerText}>
						<Text style={styles.logo}>GYMLOG</Text>
						<Text style={styles.title}>Every rep counts.</Text>
						<Text style={styles.subtitle}>Your progress starts here.</Text>
					</View>

					<View style={styles.logoIcon}>
						<Ionicons name='barbell' size={26} color={colors.primary} />
					</View>
				</View>

				<View style={styles.hero}>
					<View>
						<Text style={styles.heroLabel}>READY TO TRAIN?</Text>
						<Text style={styles.heroTitle}>Start a workout</Text>
						<Text style={styles.heroSubtitle}>Build strength, one set at a time.</Text>
					</View>

					<Pressable
						style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}
						onPress={() => router.push('/workout/new')}
					>
						<Text style={styles.startButtonText}>Start Workout</Text>

						<Ionicons name='arrow-forward' size={20} color={colors.text} />
					</Pressable>
				</View>

				<Text style={styles.sectionTitle}>Your Overview</Text>

				<View style={styles.stats}>
					<View style={styles.statCard}>
						<Ionicons name='calendar-outline' color={colors.primary} size={23} />

						<Text style={styles.statValue}>{totalWorkouts}</Text>

						<Text style={styles.statLabel}>Total workouts</Text>
					</View>

					<View style={styles.statCard}>
						<Ionicons name='layers-outline' color={colors.primary} size={23} />

						<Text style={styles.statValue}>{totalSets}</Text>

						<Text style={styles.statLabel}>Total sets</Text>
					</View>
				</View>

				<View style={styles.sectionHeader}>
					<Text style={styles.sectionTitle}>Last Workout</Text>

					<Pressable onPress={() => router.push('/history')} hitSlop={10}>
						<Text style={styles.link}>View History</Text>
					</Pressable>
				</View>

				{error ? (
					<Text style={styles.error}>Could not load your workouts.</Text>
				) : lastWorkout ? (
					<Pressable
						style={({ pressed }) => [styles.workoutCard, pressed && styles.pressed]}
						onPress={() =>
							router.push({
								pathname: '/workout/[id]',
								params: { id: String(lastWorkout.id) }
							})
						}
					>
						<View style={styles.workoutHeader}>
							<Text style={styles.workoutName}>{lastWorkout.name}</Text>

							<Ionicons name='chevron-forward' color={colors.textSecondary} size={20} />
						</View>

						<Text style={styles.workoutDate}>{formatDate(lastWorkout.date)}</Text>

						<View style={styles.workoutDetails}>
							<Text style={styles.exerciseCount}>{lastWorkout.exerciseCount} exercises</Text>

							<Text style={styles.setCount}>{lastWorkout.setCount} sets</Text>
						</View>
					</Pressable>
				) : (
					<View style={styles.emptyCard}>
						<Ionicons name='barbell-outline' size={30} color={colors.textSecondary} />

						<Text style={styles.emptyTitle}>No workouts yet</Text>

						<Text style={styles.emptyText}>
							Complete your first workout to start tracking your progress.
						</Text>
					</View>
				)}
			</ScrollView>
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background
	},
	content: {
		padding: 20,
		paddingTop: 28,
		paddingBottom: 40,
		gap: 22
	},
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: 12
	},
	headerText: {
		flex: 1
	},
	logo: {
		color: colors.primary,
		fontSize: 14,
		fontWeight: '800',
		letterSpacing: 3,
		marginBottom: 12
	},
	title: {
		color: colors.text,
		fontSize: 28,
		fontWeight: '700'
	},
	subtitle: {
		color: colors.textSecondary,
		fontSize: 14,
		marginTop: 6
	},
	logoIcon: {
		backgroundColor: '#202A1C',
		width: 52,
		height: 52,
		borderRadius: 16,
		alignItems: 'center',
		justifyContent: 'center'
	},
	hero: {
		backgroundColor: colors.primary,
		borderRadius: 24,
		padding: 22,
		gap: 24
	},
	heroLabel: {
		color: colors.background,
		fontSize: 12,
		fontWeight: '800',
		letterSpacing: 1.5,
		opacity: 0.7
	},
	heroTitle: {
		color: colors.background,
		fontSize: 25,
		fontWeight: '800',
		marginTop: 8
	},
	heroSubtitle: {
		color: colors.background,
		fontSize: 14,
		marginTop: 6,
		opacity: 0.7
	},
	startButton: {
		backgroundColor: colors.background,
		borderRadius: 14,
		padding: 16,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		gap: 10
	},
	startButtonText: {
		color: colors.text,
		fontSize: 16,
		fontWeight: '700'
	},
	sectionTitle: {
		color: colors.text,
		fontSize: 19,
		fontWeight: '700'
	},
	stats: {
		flexDirection: 'row',
		gap: 12
	},
	statCard: {
		flex: 1,
		backgroundColor: colors.surface,
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 20,
		padding: 18,
		gap: 12
	},
	statValue: {
		color: colors.text,
		fontSize: 32,
		fontWeight: '800'
	},
	statLabel: {
		color: colors.textSecondary,
		fontSize: 13
	},
	sectionHeader: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between'
	},
	link: {
		color: colors.primary,
		fontSize: 13,
		fontWeight: '600'
	},
	workoutCard: {
		backgroundColor: colors.surface,
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 20,
		padding: 20,
		gap: 12
	},
	workoutHeader: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between'
	},
	workoutName: {
		color: colors.text,
		fontSize: 18,
		fontWeight: '700',
		flex: 1
	},
	workoutDate: {
		color: colors.textSecondary,
		fontSize: 13
	},
	workoutDetails: {
		flexDirection: 'row',
		gap: 18,
		marginTop: 6
	},
	exerciseCount: {
		color: colors.primary,
		fontSize: 13,
		fontWeight: '600'
	},
	setCount: {
		color: colors.textSecondary,
		fontSize: 13
	},
	emptyCard: {
		backgroundColor: colors.surface,
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 20,
		padding: 28,
		alignItems: 'center',
		gap: 12
	},
	emptyTitle: {
		color: colors.text,
		fontSize: 17,
		fontWeight: '700'
	},
	emptyText: {
		color: colors.textSecondary,
		fontSize: 13,
		textAlign: 'center',
		lineHeight: 20
	},
	error: {
		color: '#FF6B6B',
		fontSize: 14
	},
	pressed: {
		opacity: 0.8
	}
})
