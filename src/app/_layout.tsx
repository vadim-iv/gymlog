import { colors } from '@/constants/theme'
import { Stack } from 'expo-router'
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator'

import { db } from '@/db'
import migrations from '../../drizzle/migrations'
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'

export default function RootLayout() {
	const { success, error } = useMigrations(db, migrations)

	if (error) {
		return (
			<View style={styles.container}>
				<Text style={styles.error}>Migration failed: {error.message}</Text>
			</View>
		)
	}

	if (!success) {
		return (
			<View style={styles.container}>
				<ActivityIndicator size='large' color={colors.primary} />
				<Text style={styles.message}>Preparing database...</Text>
			</View>
		)
	}

	return (
		<>
			<StatusBar style='light' />
			<Stack
				screenOptions={{
					headerShown: false,
					contentStyle: {
						backgroundColor: colors.background
					}
				}}
			>
				<Stack.Screen name='(tabs)' options={{ headerShown: false }} />

				<Stack.Screen
					name='workout/new'
					options={{
						title: 'New Workout',
						headerStyle: {
							backgroundColor: colors.background
						},
						headerShown: true,
						headerBackTitle: 'Back',
						headerTintColor: colors.text,
						headerShadowVisible: false
					}}
				/>

				<Stack.Screen
					name='workout/[id]'
					options={{
						title: 'Workout Details',
						headerStyle: {
							backgroundColor: colors.background
						},
						headerTintColor: colors.text,
						headerShadowVisible: false,
						headerShown: true,
						headerBackTitle: 'History'
					}}
				/>
			</Stack>
		</>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background,
		alignItems: 'center',
		justifyContent: 'center',
		padding: 24,
		gap: 16
	},
	message: {
		color: colors.textSecondary,
		fontSize: 14
	},
	error: {
		color: '#FF6B6B',
		fontSize: 14,
		textAlign: 'center'
	}
})
