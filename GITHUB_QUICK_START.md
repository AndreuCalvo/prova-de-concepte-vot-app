# Quick Start: Upload to GitHub

## ✅ Checklist

Follow these steps in order:

### Step 1: Install Git
- [ ] Download Git: https://git-scm.com/download/win
- [ ] Install with default settings
- [ ] **Restart PowerShell/Terminal** after installation

### Step 2: Configure Git (First Time Only)
```powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### Step 3: Initialize Repository
```powershell
cd C:\Users\andre\Projectes\prova_de_concepte
git init
```

### Step 4: Add Files
```powershell
git add .
```

### Step 5: First Commit
```powershell
git commit -m "Initial commit: Voting app with Firebase and presence system"
```

### Step 6: Create GitHub Repository
- [ ] Go to https://github.com
- [ ] Click **"+"** → **"New repository"**
- [ ] Name: `prova-de-concepte` (or your choice)
- [ ] Choose **Public** or **Private**
- [ ] **DO NOT** check "Initialize with README"
- [ ] Click **"Create repository"**

### Step 7: Connect and Push
```powershell
# Replace YOUR-USERNAME and YOUR-REPO-NAME with your actual values
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
git branch -M main
git push -u origin main
```

**Example:**
```powershell
git remote add origin https://github.com/andre/prova-de-concepte.git
git branch -M main
git push -u origin main
```

### Step 8: Verify
- [ ] Go to your GitHub repository
- [ ] Check that all files are there
- [ ] **Verify** that `.env` and `.firebaserc` are **NOT** visible (they should be ignored)

## 🔒 Security Check

Before pushing, verify these files are **NOT** tracked:
- ✅ `.env` files
- ✅ `.firebaserc`
- ✅ `node_modules/`
- ✅ `dist/`
- ✅ `firebase-debug.log`

Run this to check:
```powershell
git status
```

If any of these appear, they're already in `.gitignore` (good!).

## 🆘 Need Help?

See `GITHUB_UPLOAD_GUIDE.md` for detailed instructions and troubleshooting.

