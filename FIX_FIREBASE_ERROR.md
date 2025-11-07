# Fix: "Failed to get Firebase project your-project-id"

## The Problem

The error means Firebase can't find or access the project. This happens when:
1. The project doesn't exist in Firebase
2. You don't have access to the project
3. You're not logged in to Firebase
4. The project ID in `.firebaserc` doesn't match your actual Firebase project

## Quick Fix Steps

### Step 1: Verify Your Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Check what projects you have access to
3. Note the **exact project ID** (it's shown in the project name/URL)

### Step 2: Update .firebaserc

Your `.firebaserc` currently shows:
```json
{
  "projects": {
    "default": "voting-app-poc"
  }
}
```

**If "voting-app-poc" is NOT your actual project ID:**
1. Open `.firebaserc`
2. Replace `"voting-app-poc"` with your actual project ID from Firebase Console

**If you don't have a Firebase project yet:**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Follow the setup wizard
4. Note the project ID
5. Update `.firebaserc` with the new project ID

### Step 3: Login to Firebase

Open a terminal and run:
```bash
firebase login
```

This will open a browser for authentication.

### Step 4: Verify Project Access

After logging in, check if you can see your project:
```bash
firebase projects:list
```

You should see your project in the list.

### Step 5: Create .env.production

Create `.env.production` file with your actual Firebase configuration:

1. **Get your Firebase config from Firebase Console:**
   - Go to Project Settings → General
   - Scroll to "Your apps" → Web app
   - Copy the configuration values

2. **Create `.env.production` file:**
   ```env
   VITE_FIREBASE_API_KEY=your-actual-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-actual-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-actual-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-actual-project-id.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-actual-sender-id
   VITE_FIREBASE_APP_ID=your-actual-app-id
   VITE_FIREBASE_DATABASE_URL=https://your-actual-project-id-default-rtdb.firebaseio.com
   VITE_USE_FIREBASE_EMULATORS=false
   ```

   **Important**: Replace ALL `your-actual-*` values with your real Firebase config values!

### Step 6: Try Deploying Again

```bash
npm run firebase:deploy
```

## Common Scenarios

### Scenario 1: Project Doesn't Exist
**Solution**: Create the project in Firebase Console first, then update `.firebaserc`

### Scenario 2: Wrong Project ID
**Solution**: Update `.firebaserc` with the correct project ID from Firebase Console

### Scenario 3: Not Logged In
**Solution**: Run `firebase login` to authenticate

### Scenario 4: No Access to Project
**Solution**: Make sure you're using the correct Google account that owns/has access to the Firebase project

## Still Having Issues?

1. **Double-check project ID**: Make sure it matches exactly in:
   - `.firebaserc` file
   - `.env.production` file (VITE_FIREBASE_PROJECT_ID)
   - Firebase Console

2. **Verify login**: Run `firebase login` and make sure you're logged in

3. **Check project exists**: Go to Firebase Console and verify the project exists

4. **Try re-initializing**: 
   ```bash
   firebase init hosting
   ```
   This will let you select the correct project


