# Firebase Production Setup Guide

## Step 1: Get Your Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click the **gear icon** (⚙️) next to "Project Overview" → **Project Settings**
4. Scroll down to the **"Your apps"** section
5. Find your web app (or click **"Add app"** → **Web icon** if you haven't created one)
6. You'll see your Firebase configuration. It looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

## Step 2: Get Realtime Database URL

1. In Firebase Console, go to **Realtime Database**
2. If you haven't created it yet, click **"Create Database"**
   - Choose a location (e.g., `us-central1`)
   - Start in **test mode** (we'll update rules later)
3. Once created, you'll see the database URL at the top, like:
   ```
   https://your-project-id-default-rtdb.firebaseio.com
   ```

## Step 3: Create .env File

1. In your project root directory, create a file named `.env`
2. Copy the following template and fill in your values:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your-api-key-from-step-1
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_DATABASE_URL=https://your-project-id-default-rtdb.firebaseio.com

# Use Production Firebase (NOT emulators)
VITE_USE_FIREBASE_EMULATORS=false
```

**Important**: 
- Replace all `your-*` values with your actual Firebase configuration
- Make sure `VITE_USE_FIREBASE_EMULATORS=false` (this is critical!)

## Step 4: Configure Authentication

1. In Firebase Console, go to **Authentication** → **Sign-in method**
2. Enable **Email/Password**:
   - Click on "Email/Password"
   - Toggle "Enable" to ON
   - Click "Save"
3. (Optional) Enable **Google**:
   - Click on "Google"
   - Toggle "Enable" to ON
   - Enter a project support email
   - Click "Save"

## Step 5: Configure Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. If you haven't created it yet:
   - Click **"Create Database"**
   - Choose **"Start in test mode"** (for now)
   - Select a location (e.g., `us-central1`)
   - Click **"Enable"**
3. The database will be created with test mode rules (allows read/write for 30 days)

## Step 6: Configure Storage

1. In Firebase Console, go to **Storage**
2. If you haven't created it yet:
   - Click **"Get Started"**
   - Start in **test mode** (for now)
   - Select a location (same as Firestore)
   - Click **"Done"**

## Step 7: Install Dependencies

Make sure all dependencies are installed:

```bash
npm install
```

This will install Firebase and all other dependencies.

## Step 8: Test Your Setup

1. **Start the development server**:
   ```bash
   npm run dev
   ```

2. **Open your browser** to `http://localhost:5173` (or the port shown)

3. **Test Registration**:
   - Click "Sign up" or go to `/register`
   - Create a new account with email/password
   - Check Firebase Console → Authentication → Users to see the new user

4. **Test Login**:
   - Log in with your credentials
   - You should be redirected to the dashboard

5. **Check Firestore**:
   - Go to Firebase Console → Firestore Database
   - You should see a `users` collection
   - Click on it to see user documents with `displayName`, `photoURL`, and `createdAt`

6. **Test Google Sign-in** (if enabled):
   - Click "Sign in with Google" or "Sign up with Google"
   - Complete the Google authentication flow
   - Check that user is created in Authentication and Firestore

## Step 9: Update Security Rules (Important!)

### Firestore Rules

1. Go to **Firestore Database** → **Rules**
2. Replace the test mode rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read their own user document
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null && request.auth.uid == userId;
    }

    // Polls: authenticated users can read all polls, create polls, and update their own
    match /polls/{pollId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.uid == resource.data.createdBy;
      allow update: if request.auth != null && request.auth.uid == resource.data.createdBy;
      allow delete: if request.auth != null && request.auth.uid == resource.data.createdBy;
    }

    // Votes: authenticated users can read all votes and create votes
    match /votes/{voteId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
      allow update, delete: if false; // Votes cannot be updated or deleted
    }
  }
}
```

3. Click **"Publish"**

### Storage Rules

1. Go to **Storage** → **Rules**
2. Replace with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // User avatars: users can read/write their own avatar
    match /avatars/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId
        && request.resource.size < 5 * 1024 * 1024 // 5MB limit
        && request.resource.contentType.matches('image/.*');
    }

    // Poll images: authenticated users can read, creators can write
    match /polls/{pollId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null
        && request.resource.size < 10 * 1024 * 1024 // 10MB limit
        && request.resource.contentType.matches('image/.*');
    }
  }
}
```

3. Click **"Publish"**

### Realtime Database Rules

1. Go to **Realtime Database** → **Rules**
2. Replace with:

```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null",
    "presence": {
      "$uid": {
        ".read": "auth != null",
        ".write": "$uid === auth.uid"
      }
    },
    "onlineUsers": {
      "$uid": {
        ".read": "auth != null",
        ".write": "$uid === auth.uid"
      }
    }
  }
}
```

3. Click **"Publish"**

## Troubleshooting

### Issue: "Firebase: Error (auth/configuration-not-found)"
- **Solution**: Check that your `.env` file exists and all variables are set correctly
- Make sure variable names start with `VITE_`
- Restart the dev server after creating/updating `.env`

### Issue: "Firebase: Error (auth/unauthorized-domain)"
- **Solution**: In Firebase Console → Authentication → Settings → Authorized domains
- Add `localhost` if not already there
- For production, add your domain

### Issue: "Firebase: Error (auth/operation-not-allowed)"
- **Solution**: Make sure Email/Password or Google is enabled in Authentication → Sign-in method

### Issue: Environment variables not loading
- **Solution**: 
  - Restart the dev server (`npm run dev`)
  - Check that `.env` is in the project root (same level as `package.json`)
  - Verify all variables start with `VITE_`

### Issue: Can't see user documents in Firestore
- **Solution**: 
  - Check that Firestore is created and initialized
  - Check browser console for errors
  - Verify the user was created successfully in Authentication

## Next Steps

Once everything is working:
1. Test all authentication flows (email/password, Google)
2. Verify user documents are created in Firestore
3. Test protected routes (should redirect to login if not authenticated)
4. Update security rules for production use
5. Consider setting up custom domains for production

## Quick Checklist

- [ ] Firebase project created
- [ ] Web app added to Firebase project
- [ ] `.env` file created with all configuration values
- [ ] `VITE_USE_FIREBASE_EMULATORS=false` in `.env`
- [ ] Email/Password authentication enabled
- [ ] Google authentication enabled (optional)
- [ ] Firestore Database created
- [ ] Storage created
- [ ] Realtime Database created
- [ ] Dependencies installed (`npm install`)
- [ ] Dev server started (`npm run dev`)
- [ ] Tested registration
- [ ] Tested login
- [ ] Verified user document in Firestore
- [ ] Security rules updated


