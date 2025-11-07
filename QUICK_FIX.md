# Quick Fix: Firebase API Key Error

## The Problem
You're seeing `auth/invalid-api-key` because the `.env` file is missing or not configured correctly.

## Solution: Create .env File

### Step 1: Get Your Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click the **gear icon** (⚙️) → **Project Settings**
4. Scroll to **"Your apps"** section
5. Find your web app and copy these values:

### Step 2: Create .env File

In your project root folder (same folder as `package.json`), create a file named `.env` (with the dot at the beginning).

**Windows PowerShell:**
```powershell
New-Item -Path .env -ItemType File
```

**Or manually:**
- Create a new file in your project root
- Name it exactly `.env` (with the dot)
- Make sure it's in the same folder as `package.json`

### Step 3: Add Your Firebase Configuration

Open the `.env` file and paste this template, then replace the values with your actual Firebase config:

```env
VITE_FIREBASE_API_KEY=AIzaSy...your-actual-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
VITE_FIREBASE_DATABASE_URL=https://your-project-id-default-rtdb.firebaseio.com
VITE_USE_FIREBASE_EMULATORS=false
```

**Important:**
- Replace ALL `your-*` values with your actual Firebase values
- Do NOT use quotes around the values
- Make sure there are NO spaces around the `=` sign
- Each variable must be on its own line

### Step 4: Get Realtime Database URL

If you don't have the database URL yet:

1. In Firebase Console, go to **Realtime Database**
2. If not created, click **"Create Database"**
3. Choose location → **Test mode** → **Enable**
4. Copy the URL shown at the top (e.g., `https://your-project-id-default-rtdb.firebaseio.com`)

### Step 5: Restart Dev Server

**IMPORTANT:** After creating/updating `.env`, you MUST restart your dev server:

1. Stop the current server (Ctrl+C)
2. Start it again:
   ```bash
   npm run dev
   ```

Vite only loads environment variables when it starts, so changes to `.env` require a restart.

## Verify It's Working

After restarting, check the browser console. You should see:
```
✅ Firebase configuration loaded
Project ID: your-project-id
Auth Domain: your-project-id.firebaseapp.com
Using Emulators: false
```

If you still see errors, check:
1. ✅ `.env` file exists in project root
2. ✅ All variables start with `VITE_`
3. ✅ No quotes around values
4. ✅ No spaces around `=`
5. ✅ Dev server was restarted after creating `.env`

## Example .env File

Here's what a correctly formatted `.env` file looks like:

```env
VITE_FIREBASE_API_KEY=AIzaSyAbCdEf1234567890GhIjKlMnOpQrStUvWxYz
VITE_FIREBASE_AUTH_DOMAIN=my-voting-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=my-voting-app
VITE_FIREBASE_STORAGE_BUCKET=my-voting-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef1234567890
VITE_FIREBASE_DATABASE_URL=https://my-voting-app-default-rtdb.firebaseio.com
VITE_USE_FIREBASE_EMULATORS=false
```

## Still Having Issues?

1. **Check file location**: `.env` must be in the project root (same folder as `package.json`)
2. **Check file name**: Must be exactly `.env` (not `.env.txt` or `env`)
3. **Check format**: No quotes, no spaces around `=`
4. **Restart server**: Always restart after changing `.env`
5. **Check browser console**: Look for the validation messages


