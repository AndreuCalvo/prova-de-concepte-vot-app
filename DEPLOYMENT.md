# Deployment Guide - Firebase Hosting

This guide provides step-by-step instructions for deploying the Voting App to Firebase Hosting with secure environment variable management.

## Quick Start

```bash
# 1. Login to Firebase
npm run firebase:login

# 2. Set up production environment variables
cp .env.production.example .env.production
# Edit .env.production with your production Firebase config

# 3. Deploy
npm run firebase:deploy
```

## Prerequisites

- Node.js (v18 or higher)
- Firebase account
- Firebase CLI installed (`npm install -g firebase-tools`)

## Detailed Steps

### 1. Firebase Account Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable the following services:
   - **Authentication** (Email/Password)
   - **Firestore Database**
   - **Storage**
   - **Realtime Database**
   - **Hosting**

### 2. Install and Login to Firebase CLI

```bash
# Install Firebase CLI globally
npm install -g firebase-tools

# Login to Firebase
firebase login
```

This opens a browser window for authentication.

### 3. Initialize Firebase in Your Project

```bash
firebase init
```

**Select the following:**
- ✅ Hosting: Configure files for Firebase Hosting
- Select your Firebase project
- Public directory: `dist`
- Configure as single-page app: **Yes**
- Set up automatic builds: **No** (unless using CI/CD)
- Overwrite index.html: **No**

### 4. Configure Firebase Project

Create `.firebaserc` file:

```json
{
  "projects": {
    "default": "your-project-id"
  }
}
```

Replace `your-project-id` with your actual Firebase project ID.

### 5. Set Up Production Environment Variables

**Critical**: Environment variables are injected at **build time**, not runtime.

1. **Create `.env.production`**:
   ```bash
   cp .env.production.example .env.production
   ```

2. **Get Production Firebase Config**:
   - Go to Firebase Console → Project Settings → General
   - Scroll to "Your apps" → Web app
   - Copy the configuration values

3. **Fill `.env.production`**:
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

   **⚠️ Security Warning**: 
   - Never commit `.env.production` to Git
   - Use production Firebase credentials (not emulator values)
   - Keep this file secure and private

### 6. Deploy Security Rules

Before deploying the app, deploy security rules:

```bash
npm run firebase:deploy:rules
```

This deploys:
- Firestore rules (`firestore.rules`)
- Storage rules (`storage.rules`)
- Realtime Database rules (`database.rules.json`)

### 7. Build and Deploy

```bash
# Build with production environment variables and deploy
npm run firebase:deploy
```

This command:
1. Builds the app with production environment variables
2. Creates optimized production bundle in `dist/`
3. Deploys to Firebase Hosting
4. Provides you with the live URL

### 8. Verify Deployment

After deployment, you'll receive:
- **Hosting URL**: `https://your-project-id.web.app`
- **Alternative URL**: `https://your-project-id.firebaseapp.com`

Visit the URL to verify your app is working.

## Environment Variables Security

### Best Practices

1. **Separate Projects**: Use different Firebase projects for development and production
2. **API Key Restrictions**: 
   - Go to Firebase Console → Project Settings → General
   - Find your Web API key
   - Add HTTP referrer restrictions (e.g., `your-domain.com/*`)
3. **Never Commit Secrets**: `.env.production` is in `.gitignore` - keep it that way
4. **Review Security Rules**: Ensure production rules are restrictive
5. **Monitor Usage**: Set up billing alerts in Firebase Console

### Environment Variable Injection

Vite injects environment variables at **build time**. This means:
- Variables are embedded in the JavaScript bundle
- They are visible in the browser (client-side)
- Use Firebase Security Rules to protect your data
- API keys are public by design (Firebase uses security rules for protection)

**For truly sensitive data**, consider:
- Using Firebase Functions (server-side)
- Using Firebase Remote Config
- Implementing additional server-side validation

## Custom Domain Setup

1. Go to Firebase Console → Hosting
2. Click "Add custom domain"
3. Enter your domain name
4. Verify domain ownership (DNS or HTML file)
5. Update DNS records as instructed
6. Wait for SSL certificate (usually 5-10 minutes)

## CI/CD Integration

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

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

**Setup GitHub Secrets:**
1. Go to GitHub repository → Settings → Secrets and variables → Actions
2. Add each environment variable as a secret
3. Create Firebase Service Account:
   - Firebase Console → Project Settings → Service Accounts
   - Generate new private key
   - Add JSON content as `FIREBASE_SERVICE_ACCOUNT` secret

## Troubleshooting

### Build Fails

**Issue**: TypeScript or build errors
```bash
# Check TypeScript compilation
npm run build

# Check for linting errors
npm run lint
```

**Issue**: Environment variables not found
- Verify `.env.production` exists
- Check variables start with `VITE_` prefix
- Ensure file is in project root

### Deployment Fails

**Issue**: Not logged in
```bash
firebase login
```

**Issue**: Wrong project
- Check `.firebaserc` has correct project ID
- Verify project exists in Firebase Console

**Issue**: `dist` folder missing
- Run `npm run build:prod` first
- Check `dist` folder exists before deploying

### App Doesn't Work After Deployment

**Issue**: Environment variables incorrect
- Check browser console for errors
- Verify `.env.production` has correct values
- Rebuild and redeploy

**Issue**: Firebase services not enabled
- Go to Firebase Console
- Verify all services are enabled
- Check billing is set up (if required)

**Issue**: Security rules blocking operations
- Check Firestore/Storage/Database rules
- Test rules in Firebase Console
- Review error messages in browser console

### Environment Variables Not Loading

**Issue**: Variables not in bundle
- Ensure `.env.production` exists
- Variables must start with `VITE_`
- Rebuild after changing variables
- Clear browser cache

## Rollback Deployment

If you need to rollback to a previous version:

```bash
# List deployment history
firebase hosting:channel:list

# Rollback to previous version
firebase hosting:rollback
```

## Additional Resources

- [Firebase Hosting Documentation](https://firebase.google.com/docs/hosting)
- [Firebase CLI Reference](https://firebase.google.com/docs/cli)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
- [Firebase Security Rules](https://firebase.google.com/docs/rules)


