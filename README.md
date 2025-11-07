# Voting App

A web-based voting application built with React + TypeScript, Firebase backend, and shadcn/ui components.

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Routing**: React Router v6
- **Backend**: Firebase (Auth, Firestore, Storage, Realtime Database)
- **Linting**: ESLint
- **Formatting**: Prettier

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Firebase account (for production) or Firebase Emulators (for local development)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables (see [Firebase Setup](#firebase-setup) below)

3. Start the development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

5. Preview production build:
```bash
npm run preview
```

## Firebase Setup

### Option 1: Using Production Firebase

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add project" and follow the setup wizard
   - Enable the following services:
     - Authentication (Email/Password)
     - Firestore Database
     - Storage
     - Realtime Database

2. **Get Firebase Configuration**
   - Go to Project Settings → General
   - Scroll down to "Your apps" section
   - Click the web icon (</>) to add a web app
   - Copy the Firebase configuration object

3. **Create Environment File**
   - Create a `.env` file in the project root
   - Copy the template from `.env.example` (create it if it doesn't exist)
   - Fill in your Firebase configuration values:

```env
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_DATABASE_URL=https://your-project-id-default-rtdb.firebaseio.com
VITE_USE_FIREBASE_EMULATORS=false
```

4. **Configure Firebase Services**
   - **Authentication**: Enable Email/Password in Authentication → Sign-in method
   - **Firestore**: Create database in Firestore Database (start in test mode or production)
   - **Storage**: Storage is automatically enabled
   - **Realtime Database**: Create database in Realtime Database (start in test mode or production)

### Option 2: Using Firebase Emulators (Local Development)

Firebase Emulators allow you to develop and test locally without using production resources.

1. **Install Firebase CLI** (if not already installed):
```bash
npm run emulators:install
# Or install globally:
npm install -g firebase-tools
```

2. **Login to Firebase**:
```bash
firebase login
```

3. **Initialize Firebase in your project**:
```bash
firebase init
```
   - Select: Firestore, Authentication, Storage, Realtime Database, Emulators
   - Choose your Firebase project (or create a new one)
   - Accept default file names for rules and indexes
   - Select emulators: Auth, Firestore, Storage, Database
   - Accept default ports (or customize)

4. **Create Environment File for Emulators**:
   - Create a `.env` file with emulator configuration:

```env
VITE_FIREBASE_API_KEY=demo-api-key
VITE_FIREBASE_AUTH_DOMAIN=localhost
VITE_FIREBASE_PROJECT_ID=demo-project
VITE_FIREBASE_STORAGE_BUCKET=demo-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
VITE_FIREBASE_DATABASE_URL=http://localhost:9000?ns=demo-project
VITE_USE_FIREBASE_EMULATORS=true
VITE_FIREBASE_EMULATOR_HOST=localhost
VITE_FIREBASE_AUTH_EMULATOR_PORT=9099
VITE_FIREBASE_FIRESTORE_EMULATOR_PORT=8080
VITE_FIREBASE_STORAGE_EMULATOR_PORT=9199
VITE_FIREBASE_DATABASE_EMULATOR_PORT=9000
```

5. **Start Firebase Emulators**:
```bash
npm run emulators:start
```

   This will start all emulators and the Emulator UI at `http://localhost:4000`

6. **Start Development Server** (in a separate terminal):
```bash
npm run dev
```

### Firebase Emulator UI

When emulators are running, access the Emulator UI at:
- **URL**: http://localhost:4000
- **Features**:
  - View and manage Firestore data
  - Manage Authentication users
  - View Storage files
  - Monitor Realtime Database
  - View emulator logs

### Firebase Services Usage

The Firebase services are initialized in `src/lib/firebase.ts`:

```typescript
import { auth, firestore, storage, database } from '@/lib/firebase'

// Authentication
import { signInWithEmailAndPassword } from 'firebase/auth'
await signInWithEmailAndPassword(auth, email, password)

// Firestore
import { collection, addDoc } from 'firebase/firestore'
await addDoc(collection(firestore, 'polls'), pollData)

// Storage
import { ref, uploadBytes } from 'firebase/storage'
await uploadBytes(ref(storage, 'avatars/user.jpg'), file)

// Realtime Database
import { ref, set } from 'firebase/database'
await set(ref(database, 'presence/userId'), true)
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:prod` - Build for production with production environment variables
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run emulators:install` - Install Firebase CLI tools
- `npm run emulators:start` - Start Firebase emulators
- `npm run emulators:exec` - Execute commands with emulators
- `npm run firebase:login` - Login to Firebase CLI
- `npm run firebase:init` - Initialize Firebase in project
- `npm run firebase:deploy` - Build and deploy to Firebase Hosting
- `npm run firebase:deploy:all` - Build and deploy everything (hosting + rules)
- `npm run firebase:deploy:rules` - Deploy only security rules

## Deployment to Firebase Hosting

### Prerequisites

1. **Firebase Account**: Create an account at [Firebase Console](https://console.firebase.google.com/)
2. **Firebase CLI**: Install Firebase CLI tools:
   ```bash
   npm install -g firebase-tools
   # Or use the project script:
   npm run emulators:install
   ```

### Step-by-Step Deployment Guide

#### Step 1: Login to Firebase

```bash
npm run firebase:login
# Or directly:
firebase login
```

This will open a browser window for authentication. Follow the prompts to complete login.

#### Step 2: Initialize Firebase Project (First Time Only)

If you haven't initialized Firebase in this project yet:

```bash
npm run firebase:init
# Or directly:
firebase init
```

**Configuration Options:**
- Select **Hosting** (use arrow keys and spacebar to select)
- Choose an existing Firebase project or create a new one
- Set public directory: `dist` (default)
- Configure as single-page app: **Yes**
- Set up automatic builds and deploys with GitHub: **No** (unless you want CI/CD)
- Overwrite `index.html`: **No** (we already have one)

#### Step 3: Configure Firebase Project

Create a `.firebaserc` file in the project root (or copy from `.firebaserc.example`):

```json
{
  "projects": {
    "default": "your-project-id"
  }
}
```

Replace `your-project-id` with your actual Firebase project ID.

#### Step 4: Set Up Production Environment Variables

**Important**: Environment variables are injected at build time. For production deployment, you need a `.env.production` file.

1. **Create `.env.production` file**:
   ```bash
   cp .env.production.example .env.production
   ```

2. **Fill in production Firebase configuration**:
   ```env
   VITE_FIREBASE_API_KEY=your-production-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
   VITE_FIREBASE_APP_ID=your-app-id
   VITE_FIREBASE_DATABASE_URL=https://your-project-id-default-rtdb.firebaseio.com
   VITE_USE_FIREBASE_EMULATORS=false
   ```

   **Security Note**: 
   - Never commit `.env.production` to version control
   - Use production Firebase credentials (not development/emulator credentials)
   - Consider using Firebase Hosting environment variables for sensitive data (requires Firebase Functions)

#### Step 5: Deploy Security Rules (Optional but Recommended)

Before deploying the app, deploy your security rules:

```bash
npm run firebase:deploy:rules
# Or directly:
firebase deploy --only firestore:rules,storage:rules,database:rules
```

This ensures your Firestore, Storage, and Realtime Database rules are in place before the app goes live.

#### Step 6: Build and Deploy

Deploy the application to Firebase Hosting:

```bash
npm run firebase:deploy
# Or directly:
npm run build:prod && firebase deploy --only hosting
```

**What this does:**
1. Builds the production bundle with production environment variables
2. Deploys the `dist` folder to Firebase Hosting
3. Provides you with a live URL (e.g., `https://your-project-id.web.app`)

#### Step 7: Verify Deployment

After deployment, you'll see output like:

```
✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/your-project-id/overview
Hosting URL: https://your-project-id.web.app
```

Visit the Hosting URL to verify your app is live.

### Deploy Everything at Once

To deploy both the app and security rules in one command:

```bash
npm run firebase:deploy:all
# Or directly:
npm run build:prod && firebase deploy
```

### Custom Domain Setup

1. Go to [Firebase Console](https://console.firebase.google.com/) → Your Project → Hosting
2. Click "Add custom domain"
3. Follow the instructions to verify domain ownership
4. Update DNS records as instructed
5. Wait for SSL certificate provisioning (usually a few minutes)

### Environment Variables Security

**Important Security Considerations:**

1. **Never commit `.env.production`**: It's already in `.gitignore`, but double-check
2. **Use different Firebase projects**: Separate development and production projects
3. **Restrict API keys**: In Firebase Console → Project Settings → General, restrict your API keys:
   - Go to "API keys" section
   - Click on your web API key
   - Add HTTP referrer restrictions (e.g., `your-domain.com/*`)
4. **Review security rules**: Ensure production rules are restrictive and tested
5. **Monitor usage**: Use Firebase Console to monitor usage and set up billing alerts

### CI/CD Integration (Optional)

For automated deployments, you can integrate with GitHub Actions or other CI/CD platforms:

**Example GitHub Actions workflow** (`.github/workflows/deploy.yml`):

```yaml
name: Deploy to Firebase Hosting

on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build:prod
        env:
          VITE_FIREBASE_API_KEY: ${{ secrets.VITE_FIREBASE_API_KEY }}
          VITE_FIREBASE_AUTH_DOMAIN: ${{ secrets.VITE_FIREBASE_AUTH_DOMAIN }}
          VITE_FIREBASE_PROJECT_ID: ${{ secrets.VITE_FIREBASE_PROJECT_ID }}
          VITE_FIREBASE_STORAGE_BUCKET: ${{ secrets.VITE_FIREBASE_STORAGE_BUCKET }}
          VITE_FIREBASE_MESSAGING_SENDER_ID: ${{ secrets.VITE_FIREBASE_MESSAGING_SENDER_ID }}
          VITE_FIREBASE_APP_ID: ${{ secrets.VITE_FIREBASE_APP_ID }}
          VITE_FIREBASE_DATABASE_URL: ${{ secrets.VITE_FIREBASE_DATABASE_URL }}
          VITE_USE_FIREBASE_EMULATORS: false
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          channelId: live
          projectId: your-project-id
```

### Troubleshooting Deployment

**Build fails:**
- Check that all environment variables are set in `.env.production`
- Verify TypeScript compilation: `npm run build` (without production mode)
- Check for linting errors: `npm run lint`

**Deployment fails:**
- Verify you're logged in: `firebase login`
- Check project ID in `.firebaserc` matches your Firebase project
- Ensure `dist` folder exists after build
- Check Firebase Hosting quota and billing status

**App doesn't work after deployment:**
- Verify environment variables are correct (check browser console)
- Ensure `VITE_USE_FIREBASE_EMULATORS=false` in production
- Check Firebase services are enabled in Firebase Console
- Verify security rules allow necessary operations
- Check browser console for errors

**Environment variables not loading:**
- Ensure `.env.production` exists and has correct values
- Verify variables start with `VITE_` prefix
- Rebuild after changing environment variables
- Clear browser cache and hard refresh

## Project Structure

```
src/
├── components/     # Reusable UI components
│   ├── layout/    # Layout components (Header, Sidebar, MainLayout)
│   └── ui/        # shadcn/ui components
├── pages/         # Page components
├── features/      # Feature-specific modules
├── hooks/         # Custom React hooks
├── lib/           # Utility functions
│   └── firebase.ts # Firebase initialization
└── types/         # TypeScript type definitions
```

## Firebase Security Rules

Security rules are configured in:
- `firestore.rules` - Firestore security rules
- `storage.rules` - Storage security rules
- `database.rules.json` - Realtime Database security rules

**Important**: Update these rules for production! The default rules are permissive for development.

## Environment Variables

All Firebase configuration uses environment variables prefixed with `VITE_`. These are loaded at build time by Vite.

**Never commit `.env` files to version control!** The `.env.example` file shows the required variables.

## Theme

The app uses a soft theme with shadcn/ui components. Theme colors can be customized in `src/index.css`.

## Troubleshooting

### Firebase Connection Issues

- **Check environment variables**: Ensure all `VITE_FIREBASE_*` variables are set
- **Check emulator status**: If using emulators, ensure they're running (`npm run emulators:start`)
- **Check browser console**: Look for Firebase initialization errors

### Emulator Issues

- **Port conflicts**: If ports are in use, change them in `firebase.json` and `.env`
- **Emulator not connecting**: Ensure `VITE_USE_FIREBASE_EMULATORS=true` in `.env`
- **Data not persisting**: Emulator data is in-memory by default. Use `firebase emulators:export` to save data

### Build Issues

- **Environment variables not loading**: Ensure variables start with `VITE_` prefix
- **Firebase not initialized**: Check that `src/lib/firebase.ts` is imported correctly

