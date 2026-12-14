# MoodMate

MoodMate is a cross-platform movie discovery app built with Expo and React Native. It uses an AI mood analysis to translate the user's selected emotions and free-text feelings into suitable movie genres, then uses TMDB to surface matching films.

- **Mobile:** Android and iOS
- **Web:** Supported through Expo web
- **Version:** 1.0.0

## Features

- Email and password authentication with Firebase Authentication
- Persistent authentication with AsyncStorage on native platforms
- Mood selection with 12 expressive moods
- AI-assisted mood and genre analysis through Gemini
- Personalized movie recommendations based on the user's mood
- Top-rated filtering and mood summary modification
- Now-playing and searchable TMDB movie catalog
- Genre-based discovery categories
- Detailed movie pages with release year, rating, overview, genres, runtime, IMDb link, and YouTube trailers
- Personal favourites stored in Firebase Firestore
- Profile, account status, password change, and sign-out flows
- Cinematic glass-style UI with animations and responsive tab navigation

## Tech Stack

| Area | Technology |
|---|---|
| Framework | Expo 58, React Native 0.88 |
| UI | React 19, NativeWind/Tailwind CSS, Reanimated, Lucide icons |
| Routing | Expo Router with typed routes |
| Authentication | Firebase Authentication |
| Database | Firebase Cloud Firestore |
| AI | Google Gemini via `@google/genai` |
| Movie data | The Movie Database (TMDB) API |
| Language | TypeScript 6 |
| Storage | React Native AsyncStorage |

## Prerequisites

Install the following before starting:

- Node.js 20 or newer
- npm
- Expo CLI (used through `npx expo`)
- An Android emulator, iOS simulator, physical device, or web browser
- Firebase project
- TMDB API access token
- Google Gemini API key

For native development, follow the corresponding platform setup in the [Expo documentation](https://docs.expo.dev/get-started/set-up-your-environment/).

## Environment Setup

Create a local environment file from the example:

```bash
cp .env.example .env
```

Add the required values:

```dotenv
# Firebase
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=

# TMDB
EXPO_PUBLIC_TMDB_ACCESS_TOKEN=

# Google Gemini
EXPO_PUBLIC_GEMINI_API_KEY=
```

### Firebase

1. Create a Firebase project in the [Firebase console](https://console.firebase.google.com/).
2. Add an Android app and/or iOS app if you plan to use native builds.
3. Enable **Email/Password** under Firebase Authentication > Sign-in method.
4. Create a Firestore database.
5. Copy the web app configuration values into `.env`.
6. Configure Firestore security rules so users can only access their own `users/{uid}/favourites` documents.

Example rule shape:

```text
match /users/{uid}/favourites/{movieId} {
  allow read, write: if request.auth != null && request.auth.uid == uid;
}
```

### TMDB

Create an API access token in your [TMDB account](https://www.themoviedb.org/settings/api), then set it as `EXPO_PUBLIC_TMDB_ACCESS_TOKEN`. MoodMate sends this token as the Bearer token for movie discovery, search, now-playing, and movie-detail requests.

### Gemini

Create an API key for Gemini and set it as `EXPO_PUBLIC_GEMINI_API_KEY`. The app uses the `gemini-3.5-flash-lite` model to return structured mood analysis JSON containing 2–4 genres, an emotional tone, and a short explanation.

> `EXPO_PUBLIC_*` variables are included in the client bundle. Use them for public client configuration, restrict provider keys where possible, and never commit `.env` or private credentials.

## Installation

```bash
npm install
```

## Running the App

Start the Expo development server:

```bash
npx expo start
```

Then choose one of the available launch options:

```bash
npx expo start --android
npx expo start --ios
npx expo start --web
```

Other useful commands:

```bash
npm run android
npm run ios
npm run web
npm run lint
```

## Available Scripts

| Script | Description |
|---|---|
| `npm run start` | Start the Expo development server |
| `npm run android` | Run the native Android app |
| `npm run ios` | Run the native iOS app |
| `npm run web` | Start Expo's web development server |
| `npm run lint` | Run Expo/ESLint checks |
| `npm run reset-project` | Move starter example code aside and prepare a clean app directory |

## Project Structure

```text
src/
├── app/                    # Expo Router screens and layouts
│   ├── (auth)/             # Login and signup routes
│   ├── (tabs)/             # Home, Explore, Profile, and account routes
│   ├── movie/[id].tsx      # Movie details
│   └── recommendation.tsx  # Mood-based recommendation results
├── components/
│   ├── layout/             # App background and splash components
│   ├── mood/               # Mood selection and feelings controls
│   ├── recommendation/     # Movie cards and recommendation UI
│   └── ui/                 # Reusable glass-style components
├── features/
│   ├── auth/               # Authentication provider, actions, and validation
│   ├── favourites/         # Favourite movie state and types
│   ├── mood/               # Mood definitions and validation
│   └── recommendation/     # Mood analysis types and orchestration
├── services/
│   ├── ai/                 # Gemini service
│   ├── api/                # TMDB requests and genre mapping
│   └── firebase/           # Firebase and Firestore configuration
└── theme/                  # Colors, spacing, typography, glass, and animations
```

## How Recommendations Work

1. The user selects one or more moods and describes their feelings.
2. MoodMate sends the selections to Gemini with a restricted list of supported genres.
3. Gemini returns a structured analysis with 2–4 genres, an emotional tone, and a reason.
4. The genres are mapped to TMDB genre IDs.
5. TMDB discovery results are displayed in a filterable recommendation grid.
6. Selecting a film opens details, an optional trailer, IMDb link, and favourite controls.

## Building with EAS

This project includes an `eas.json` configuration with development, preview, and production profiles.

```bash
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform ios --profile production
```

For native builds, configure Firebase and each provider for the exact package/bundle identifier defined in `app.json`:

- Android package: `com.nadeeja.moodmate`
- iOS bundle identifier: `com.nadeeja.moodmate`

Generated `android/` and `ios/` directories are ignored by Git and should be created by EAS or Expo Continuous Native Generation rather than edited manually.

## Quality Checks

Before submitting changes, run:

```bash
npm run lint
npx tsc --noEmit
```

Use `npx expo-doctor` to diagnose Expo dependency and configuration issues, and `npx expo install --fix` to align native package versions with the current Expo SDK.

## Troubleshooting

- **Missing environment variable:** Restart the Expo server after changing `.env`.
- **Firebase initialization fails:** Verify all six Firebase variables and enable Email/Password authentication.
- **TMDB requests fail:** Confirm the Bearer access token and network connection.
- **Gemini is unavailable:** Verify the Gemini key and API quota.
- **Native module errors:** Run a development build instead of using Expo Go when a native package requires custom native code.
- **Stale generated files:** Stop the server, clear Metro cache with `npx expo start -c`, and reinstall dependencies if needed.

## Contributing

1. Fork the repository.
2. Create a focused feature branch.
3. Keep changes consistent with the existing Expo Router, TypeScript, and component structure.
4. Run lint and type checking before opening a pull request.
5. Submit a clear pull request describing the motivation and validation performed.

## Repository

- GitHub: [Nadeeja-Amaraweera/MoodMateApp](https://github.com/Nadeeja-Amaraweera/MoodMateApp)

## License

See [LICENSE](./LICENSE) for license information.
