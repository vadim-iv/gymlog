import { colors } from '@/constants/theme'
import { Exercise } from '@/repositories/exercise.repository'
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native'

interface Props {
	visible: boolean
	exercises: Exercise[]
	onSelect: (exercise: Exercise) => void
	onClose: () => void
}

export function ExercisePicker({ visible, exercises, onSelect, onClose }: Props) {
	return (
		<Modal
			visible={visible}
			animationType='slide'
			presentationStyle='pageSheet'
			onRequestClose={onClose}
		>
			<View style={styles.container}>
				<View style={styles.header}>
					<Text style={styles.title}>Select Exercise</Text>
					<Pressable onPress={onClose}>
						<Text style={styles.close}>Cancel</Text>
					</Pressable>
				</View>

				<FlatList
					data={exercises}
					keyExtractor={(item) => String(item.id)}
					renderItem={({ item }) => (
						<Pressable style={styles.item} onPress={() => onSelect(item)}>
							<Text style={styles.name}>{item.name}</Text>
							<Text style={styles.group}>{item.muscleGroup}</Text>
						</Pressable>
					)}
					ListEmptyComponent={
						<Text style={styles.empty}>
							No exercises available. Add some from the Exercises tab.
						</Text>
					}
				/>
			</View>
		</Modal>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background,
		padding: 24,
		paddingTop: 40
	},
	header: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginBottom: 24
	},
	title: {
		color: colors.text,
		fontSize: 24,
		fontWeight: '700'
	},
	close: {
		color: colors.primary,
		fontSize: 15
	},
	item: {
		padding: 18,
		backgroundColor: colors.surface,
		borderRadius: 14,
		marginBottom: 10,
		borderWidth: 1,
		borderColor: colors.border
	},
	name: {
		color: colors.text,
		fontSize: 16,
		fontWeight: '600'
	},
	group: {
		color: colors.textSecondary,
		marginTop: 5
	},
	empty: {
		color: colors.textSecondary,
		textAlign: 'center',
		marginTop: 32
	}
})
