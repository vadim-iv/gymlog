# GymLog

A simple workout tracking mobile application built with **React Native, Expo, TypeScript, and SQLite**.

Created as a university project to explore React Native development, local data persistence, relational databases, and mobile navigation.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/)
- [Node.js](https://nodejs.org/)
- [Expo Go](https://expo.dev/go) on your mobile device, or an Android/iOS emulator

### Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/YOUR_USERNAME/GymLog.git
cd GymLog
bun install
```

Start the Expo development server:

```bash
bun expo start
```

Scan the QR code using Expo Go or launch the application in an emulator.

### Database

GymLog uses a local SQLite database. The database is initialized automatically, and Drizzle migrations run when the application starts.

To generate a new migration after modifying the database schema:

```bash
bunx drizzle-kit generate
```

No external database server or API configuration is required.

## Tech Stack

| Technology | Purpose |
|---|---|
| **React Native** | Cross-platform mobile UI |
| **Expo** | Development tooling and native APIs |
| **Expo Router** | File-based navigation and dynamic routes |
| **TypeScript** | Static typing |
| **SQLite (`expo-sqlite`)** | Local relational database |
| **Drizzle ORM** | Type-safe queries, schema, and migrations |
| **Bun** | Package management and development commands |
| **Ionicons** | Interface icons |

## Features

- **Exercise Library** — Create, search, edit, filter, and delete exercises.
- **Workout Tracking** — Create workouts with multiple exercises and sets.
- **Set Logging** — Record weights and repetitions for each set.
- **Workout History** — Browse completed workouts and delete previous sessions.
- **Workout Details** — View exercises, sets, weights, and repetitions from past workouts.
- **Dashboard** — View total workouts, total sets, and the most recent session.
- **Offline Storage** — All completed workout data is stored locally on the device.

## Project Structure

```text
src/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx
│   │   ├── history.tsx
│   │   └── exercises.tsx
│   ├── workout/
│   │   ├── new.tsx
│   │   └── [id].tsx
│   └── _layout.tsx
├── components/
├── constants/
│   └── theme.ts
├── db/
│   ├── index.ts
│   └── schema.ts
├── hooks/
└── repositories/

drizzle/
```

The application follows a simple layered architecture:

**Screen → Custom Hook → Repository → Drizzle ORM → SQLite**

- **Screens** handle presentation and user interactions.
- **Components** contain reusable UI elements.
- **Hooks** connect React state and database operations.
- **Repositories** encapsulate database queries and mutations.
- **Drizzle ORM** provides type-safe access to SQLite.

## Database Design

The database consists of four related tables:

| Table | Description |
|---|---|
| `exercises` | Exercise definitions and muscle groups |
| `workouts` | Completed workout sessions |
| `workout_exercises` | Exercises performed during each workout |
| `workout_sets` | Weight, repetitions, and set numbers |

### Relationships

```text
workouts
   └── workout_exercises
          ├── exercises
          └── workout_sets
```

Some important implementation details:

- **Foreign keys** maintain referential integrity.
- **ON DELETE CASCADE** removes associated exercises and sets when a workout is deleted.
- **ON DELETE RESTRICT** prevents deleting catalog exercises referenced by workout history.
- **Transactions** ensure an entire workout is saved atomically.
- **Drizzle `useLiveQuery()`** automatically refreshes subscribed data when SQLite changes.

## Key Concepts Explored

This project was an opportunity to practice several React Native and database concepts:

- React Native components such as `View`, `Text`, `Pressable`, `FlatList`, and `Modal`.
- Mobile layouts using `StyleSheet`, `SafeAreaView`, and `KeyboardAvoidingView`.
- Navigation with Expo Router, including dynamic routes (`[id].tsx`).
- Custom React hooks and local component state.
- SQLite relationships, joins, transactions, and cascading deletes.
- Type-safe database queries and schema migrations with Drizzle ORM.
- Separating presentation logic from database access.

## Notes

- The application works offline and does not require authentication or a backend.
- Workouts are saved permanently in local SQLite storage until the application's data is cleared or the records are deleted.
- Unfinished workouts exist only in React state and are not restored after restarting the application.
- The UI uses a dark theme with lime accents.
- The project is intended as a learning exercise rather than a production-ready fitness application.

## License

Created for educational purposes.