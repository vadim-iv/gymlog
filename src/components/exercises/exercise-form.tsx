import { useEffect, useState } from 'react'
import {
	KeyboardAvoidingView,
	Modal,
	Platform,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	View
} from 'react-native'

import { colors } from '@/constants/theme'
import type { Exercise, ExerciseInput } from '@/repositories/exercise.repository'

const MUSCLE_GROUPS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core'] as const

type Props = {
	visible: boolean
	exercise: Exercise | null
	saving: boolean
	onClose: () => void
	onSave: (data: ExerciseInput) => Promise<void>
}

export function ExerciseForm({ visible, exercise, saving, onClose, onSave }: Props) {
	const [name, setName] = useState('')
	const [muscleGroup, setMuscleGroup] = useState('Chest')

	useEffect(() => {
		if (!visible) return

		setName(exercise?.name ?? '')
		setMuscleGroup(exercise?.muscleGroup ?? 'Chest')
	}, [visible, exercise])

	const isValid = name.trim().length >= 2

	async function handleSave() {
		if (!isValid || saving) return

		await onSave({
			name: name.trim(),
			muscleGroup
		})
	}

	return (
		<Modal visible={visible} transparent animationType='slide' onRequestClose={onClose}>
			<KeyboardAvoidingView
				style={styles.overlay}
				behavior={Platform.OS === 'ios' ? 'padding' : undefined}
			>
				<View style={styles.sheet}>
					<ScrollView keyboardShouldPersistTaps='handled' contentContainerStyle={styles.content}>
						<View style={styles.header}>
							<Text style={styles.title}>{exercise ? 'Edit Exercise' : 'Add Exercise'}</Text>

							<Pressable onPress={onClose} disabled={saving}>
								<Text style={styles.close}>Cancel</Text>
							</Pressable>
						</View>

						<Text style={styles.label}>Exercise name</Text>

						<TextInput
							style={styles.input}
							placeholder='e.g. Bench Press'
							placeholderTextColor={colors.textSecondary}
							value={name}
							onChangeText={setName}
							maxLength={50}
							autoCapitalize='words'
							keyboardAppearance='dark'
						/>

						<Text style={styles.label}>Muscle group</Text>

						<View style={styles.groups}>
							{MUSCLE_GROUPS.map((group) => {
								const selected = muscleGroup === group

								return (
									<Pressable
										key={group}
										onPress={() => setMuscleGroup(group)}
										style={[styles.group, selected && styles.selectedGroup]}
									>
										<Text style={[styles.groupText, selected && styles.selectedGroupText]}>
											{group}
										</Text>
									</Pressable>
								)
							})}
						</View>

						<Pressable
							style={[styles.saveButton, (!isValid || saving) && styles.disabled]}
							disabled={!isValid || saving}
							onPress={handleSave}
						>
							<Text style={styles.saveText}>{saving ? 'Saving...' : 'Save Exercise'}</Text>
						</Pressable>
					</ScrollView>
				</View>
			</KeyboardAvoidingView>
		</Modal>
	)
}

const styles = StyleSheet.create({
	overlay: {
		flex: 1,
		backgroundColor: 'rgba(0,0,0,0.7)',
		justifyContent: 'flex-end'
	},
	sheet: {
		backgroundColor: colors.surface,
		borderTopLeftRadius: 28,
		borderTopRightRadius: 28,
		borderWidth: 1,
		borderColor: colors.border,
		maxHeight: '90%'
	},
	content: {
		padding: 24,
		paddingBottom: 40,
		gap: 14
	},
	header: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginBottom: 10
	},
	title: {
		color: colors.text,
		fontSize: 23,
		fontWeight: '700'
	},
	close: {
		color: colors.textSecondary,
		fontSize: 14
	},
	label: {
		color: colors.text,
		fontSize: 14,
		fontWeight: '600'
	},
	input: {
		color: colors.text,
		backgroundColor: colors.background,
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 12,
		padding: 14,
		fontSize: 16
	},
	groups: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 8
	},
	group: {
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 12,
		paddingHorizontal: 16,
		paddingVertical: 11
	},
	selectedGroup: {
		backgroundColor: colors.primary,
		borderColor: colors.primary
	},
	groupText: {
		color: colors.textSecondary,
		fontSize: 14
	},
	selectedGroupText: {
		color: colors.background,
		fontWeight: '700'
	},
	saveButton: {
		backgroundColor: colors.primary,
		borderRadius: 14,
		padding: 16,
		alignItems: 'center',
		marginTop: 18
	},
	saveText: {
		color: colors.background,
		fontWeight: '700',
		fontSize: 16
	},
	disabled: {
		opacity: 0.4
	}
})
