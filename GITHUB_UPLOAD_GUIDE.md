# Guide: Upload Your Project to GitHub

This guide will help you upload your project to GitHub step by step.

## Prerequisites

1. **Install Git** (if not already installed):
   - Download from: https://git-scm.com/download/win
   - Install with default settings
   - Restart your terminal/PowerShell after installation

2. **Create a GitHub Account** (if you don't have one):
   - Go to: https://github.com
   - Sign up for a free account

## Step-by-Step Instructions

### Step 1: Verify Git Installation

Open PowerShell and check if Git is installed:

```powershell
git --version
```

If you see a version number, Git is installed. If not, install it first (see Prerequisites).

### Step 2: Configure Git (First Time Only)

If this is your first time using Git, configure your name and email:

```powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

Replace with your actual name and email (the one you use for GitHub).

### Step 3: Initialize Git Repository

Navigate to your project folder and initialize Git:

```powershell
cd C:\Users\andre\Projectes\prova_de_concepte
git init
```

This creates a new Git repository in your project folder.

### Step 4: Check What Files Will Be Committed

Before committing, let's see what files Git will track:

```powershell
git status
```

**Important**: Make sure these files are NOT tracked (they should be in `.gitignore`):
- ✅ `.env` files (your Firebase secrets)
- ✅ `.firebaserc` (your Firebase project config)
- ✅ `node_modules/` (dependencies)
- ✅ `dist/` (build output)
- ✅ `firebase-debug.log` (debug logs)

If any of these appear in `git status`, they're already in `.gitignore` (which is good!).

### Step 5: Add Files to Git

Add all files to Git staging area:

```powershell
git add .
```

This adds all files except those in `.gitignore`.

### Step 6: Create Your First Commit

Commit the files with a message:

```powershell
git commit -m "Initial commit: Voting app with Firebase and presence system"
```

### Step 7: Create a GitHub Repository

1. Go to [GitHub](https://github.com)
2. Click the **"+"** icon in the top right → **"New repository"**
3. Fill in the details:
   - **Repository name**: `prova-de-concepte` (or your preferred name)
   - **Description**: "Voting app with Firebase authentication and real-time presence"
   - **Visibility**: Choose **Public** or **Private**
   - **DO NOT** check "Initialize with README" (we already have files)
   - **DO NOT** add .gitignore or license (we already have them)
4. Click **"Create repository"**

### Step 8: Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. Use these:

```powershell
# Add GitHub as remote (replace YOUR-USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git

# Rename main branch (if needed)
git branch -M main

# Push your code to GitHub
git push -u origin main
```

**Example:**
```powershell
git remote add origin https://github.com/andre/prova-de-concepte.git
git branch -M main
git push -u origin main
```

### Step 9: Verify Upload

1. Go to your GitHub repository page
2. You should see all your files there
3. Make sure `.env` files and `.firebaserc` are **NOT** visible (they should be ignored)

## Important Security Notes

### ✅ Files That Should NOT Be on GitHub

These files are already in `.gitignore` and won't be uploaded:
- `.env` - Contains your Firebase API keys
- `.env.production` - Contains production secrets
- `.firebaserc` - Contains your Firebase project ID
- `node_modules/` - Dependencies (too large)
- `dist/` - Build output (can be regenerated)
- `firebase-debug.log` - Debug logs

### ✅ Files That SHOULD Be on GitHub

These files are safe and should be uploaded:
- `package.json` - Dependencies list
- `src/` - Your source code
- `README.md` - Project documentation
- `.gitignore` - Git ignore rules
- `env.production.example` - Example config (without secrets)
- All other configuration files

## Troubleshooting

### Issue 1: "git: command not found"
**Solution**: Install Git from https://git-scm.com/download/win

### Issue 2: "Authentication failed"
**Solution**: 
- Use a Personal Access Token instead of password
- Go to GitHub → Settings → Developer settings → Personal access tokens → Generate new token
- Use the token as your password when pushing

### Issue 3: "Repository not found"
**Solution**: 
- Check that the repository name matches exactly
- Make sure you have access to the repository
- Verify the remote URL: `git remote -v`

### Issue 4: "Large files" error
**Solution**: 
- Make sure `node_modules/` and `dist/` are in `.gitignore`
- If you already committed them, remove them:
  ```powershell
  git rm -r --cached node_modules
  git rm -r --cached dist
  git commit -m "Remove node_modules and dist from tracking"
  ```

## Next Steps After Uploading

1. **Add a README**: Update `README.md` with project description, setup instructions, etc.
2. **Add a License**: Consider adding a LICENSE file
3. **Set up GitHub Actions**: For CI/CD (optional)
4. **Protect Main Branch**: In repository settings, enable branch protection (optional)

## Quick Reference Commands

```powershell
# Check status
git status

# Add all files
git add .

# Commit changes
git commit -m "Your commit message"

# Push to GitHub
git push

# Pull from GitHub
git pull

# Check remote
git remote -v

# View commit history
git log
```

## Need Help?

- **Git Documentation**: https://git-scm.com/doc
- **GitHub Help**: https://docs.github.com
- **Git Cheat Sheet**: https://education.github.com/git-cheat-sheet-education.pdf

