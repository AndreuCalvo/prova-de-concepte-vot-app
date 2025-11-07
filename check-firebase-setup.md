# Firebase Setup Check

## Issue: "Failed to get Firebase project your-project-id"

This error means Firebase is trying to access a project with the placeholder name "your-project-id" instead of your actual project ID.

## Solution Steps

### Step 1: Verify Your Firebase Project ID

Your `.firebaserc` file shows:
```json
{
  "projects": {
    "default": "voting-app-poc"
  }
}
```

This means your project ID should be `voting-app-poc`.

### Step 2: Verify the Project Exists

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Check if you have a project named `voting-app-poc`
3. If you don't have this project, you need to either:
   - Create it in Firebase Console, OR
   - Update `.firebaserc` with your actual project ID

### Step 3: Check Your Environment Variables

If you're trying to deploy, make sure your `.env.production` file has the correct project ID:

1. Check if `.env.production` exists
2. Make sure it has:
   ```env
   VITE_FIREBASE_PROJECT_ID=voting-app-poc
   ```
   (Replace `voting-app-poc` with your actual project ID if different)

### Step 4: Login to Firebase

Make sure you're logged in to Firebase CLI:

```bash
# If using npm scripts:
npm run firebase:login

# Or directly:
firebase login
```

### Step 5: Verify Project Access

After logging in, verify you can access the project:

```bash
firebase projects:list
```

This will show all projects you have access to. Make sure `voting-app-poc` (or your project ID) is in the list.

## Common Issues

### Issue 1: Project Doesn't Exist
**Solution**: Create the project in Firebase Console first, then try deploying again.

### Issue 2: Wrong Project ID in .firebaserc
**Solution**: Update `.firebaserc` with the correct project ID from Firebase Console.

### Issue 3: Not Logged In
**Solution**: Run `firebase login` to authenticate.

### Issue 4: No Access to Project
**Solution**: Make sure you're using the correct Google account that has access to the Firebase project.

## Quick Fix

1. **Update `.firebaserc`** with your actual project ID:
   ```json
   {
     "projects": {
       "default": "YOUR-ACTUAL-PROJECT-ID"
     }
   }
   ```

2. **Create/Update `.env.production`** with your actual Firebase config:
   ```env
   VITE_FIREBASE_PROJECT_ID=YOUR-ACTUAL-PROJECT-ID
   VITE_FIREBASE_AUTH_DOMAIN=YOUR-ACTUAL-PROJECT-ID.firebaseapp.com
   # ... other config values
   ```

3. **Login to Firebase**:
   ```bash
   firebase login
   ```

4. **Try deploying again**:
   ```bash
   npm run firebase:deploy
   ```


