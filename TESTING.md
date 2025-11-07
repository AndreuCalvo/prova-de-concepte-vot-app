# Testing Guide - Voting App

## Prerequisites

Before testing the app, make sure you have:

1. **Node.js** (v18 or higher) installed
   - Download from: https://nodejs.org/
   - Verify installation: Open terminal and run `node --version`
   - If not installed, download and install Node.js first

2. **npm** (comes with Node.js)
   - Verify installation: Run `npm --version`

## Step-by-Step Testing Instructions

### Step 1: Install Dependencies

Open your terminal in the project directory and run:

```bash
npm install
```

This will install all required packages (React, TypeScript, Vite, Tailwind CSS, etc.)

**Expected output:** You should see a progress bar and then "added X packages" message.

### Step 2: Start the Development Server

Run the development server:

```bash
npm run dev
```

**Expected output:** You should see something like:
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 3: Open the App in Browser

1. Copy the local URL (usually `http://localhost:5173/`)
2. Open your web browser (Chrome, Firefox, Edge, etc.)
3. Paste the URL in the address bar and press Enter

### Step 4: Test the Application

#### Test Login Page
- **URL:** `http://localhost:5173/login`
- You should see a login form with email and password fields
- Try entering any email/password (authentication not implemented yet)
- Click "Sign in" - it should redirect to the dashboard

#### Test Dashboard
- **URL:** `http://localhost:5173/dashboard`
- You should see:
  - Header with logo, user name, and avatar
  - Sidebar with navigation links (on desktop)
  - Dashboard content with sample polls
  - "New Poll" button

#### Test Navigation
- Click on the **hamburger menu** (☰) in the header:
  - On mobile: Opens sidebar as an overlay
  - On desktop: Toggles sidebar visibility
- Click on **"New Poll"** in the sidebar or dashboard
- Click on **"Profile"** in the sidebar or user menu

#### Test Create Poll Page
- **URL:** `http://localhost:5173/polls/new`
- Fill in:
  - Poll title (required)
  - Description (optional)
  - At least 2 options (add more with "Add Option" button)
- Click "Create Poll" - should redirect to dashboard

#### Test Poll Detail Page
- **URL:** `http://localhost:5173/polls/1` (or any ID)
- You should see:
  - Poll title and description
  - Voting options with progress bars
  - Vote buttons for each option
  - Total votes count

#### Test Profile Page
- **URL:** `http://localhost:5173/profile`
- You should see:
  - User avatar
  - User information (name, email, member since)
  - Edit profile and change password buttons

#### Test User Menu
- Click on the **avatar** in the header
- Dropdown menu should appear with:
  - Profile option
  - Logout option
- Click "Profile" - should navigate to profile page
- Click "Logout" - should redirect to login page

### Step 5: Test Responsive Design

1. **Desktop View:**
   - Open browser DevTools (F12)
   - Make sure you're in desktop view
   - Sidebar should be visible on the left
   - Header should show full logo and user name

2. **Mobile View:**
   - In DevTools, toggle device toolbar (Ctrl+Shift+M)
   - Select a mobile device (e.g., iPhone 12)
   - Sidebar should be hidden
   - Hamburger menu should open sidebar as overlay
   - Header should show only logo icon (text hidden)

3. **Tablet View:**
   - Test at different breakpoints (768px, 1024px)
   - Layout should adapt smoothly

### Step 6: Test Accessibility

1. **Keyboard Navigation:**
   - Press `Tab` to navigate through interactive elements
   - Press `Enter` or `Space` to activate buttons
   - Dropdown menus should open/close with keyboard

2. **Screen Reader:**
   - Use browser screen reader (if available)
   - All buttons should have proper labels
   - Forms should have associated labels

3. **Focus Indicators:**
   - When tabbing, elements should show focus rings
   - Focus should be visible and clear

## Troubleshooting

### Issue: "npm is not recognized"
**Solution:** Node.js is not installed or not in PATH
- Install Node.js from https://nodejs.org/
- Restart your terminal after installation

### Issue: "Cannot find module" errors
**Solution:** Dependencies not installed
- Run `npm install` again
- Delete `node_modules` folder and `package-lock.json`, then run `npm install`

### Issue: Port 5173 already in use
**Solution:** Another process is using the port
- Stop the other process, or
- Vite will automatically try the next available port (5174, 5175, etc.)

### Issue: Page shows blank or errors
**Solution:** Check browser console
- Open DevTools (F12)
- Check Console tab for errors
- Check Network tab for failed requests

### Issue: Styles not loading
**Solution:** Tailwind CSS might not be processing
- Make sure `postcss.config.js` exists
- Restart the dev server
- Check that `src/index.css` imports Tailwind directives

## Quick Test Checklist

- [ ] Dependencies installed (`npm install`)
- [ ] Dev server running (`npm run dev`)
- [ ] App opens in browser
- [ ] Login page displays correctly
- [ ] Dashboard shows with header and sidebar
- [ ] Navigation works (sidebar, menu)
- [ ] Create poll form works
- [ ] Poll detail page displays
- [ ] Profile page displays
- [ ] User dropdown menu works
- [ ] Responsive design works (mobile/desktop)
- [ ] Keyboard navigation works
- [ ] No console errors

## Next Steps

After testing the UI:
1. Integrate Firebase Authentication
2. Connect to Firebase Firestore for data
3. Implement actual voting functionality
4. Add user authentication checks
5. Add error handling and loading states


