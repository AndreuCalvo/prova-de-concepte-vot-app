import { Routes, Route, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './components/ProtectedRoute'
import { MainLayout } from './components/layout/MainLayout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import NewPoll from './pages/NewPoll'
import PollDetail from './pages/PollDetail'
import Profile from './pages/Profile'
import { useAuth } from './hooks/useAuth'

function App() {
  const { currentUser, userData, logout } = useAuth()

  // Redirect authenticated users away from login/register pages
  const PublicRoute = ({ children }: { children: React.ReactNode }) => {
    if (currentUser) {
      return <Navigate to="/dashboard" replace />
    }
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-background">
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout
                userName={userData?.displayName || currentUser?.displayName || currentUser?.email || 'User'}
                userAvatar={userData?.photoURL || currentUser?.photoURL || undefined}
                onLogout={logout}
              />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="polls/new" element={<NewPoll />} />
          <Route path="polls/:id" element={<PollDetail />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </div>
  )
}

export default App

