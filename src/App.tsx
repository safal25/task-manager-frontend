import { useCallback, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { auth, UnauthorizedError } from './api'
import { Login } from './components/Login'
import { ErrorContext } from './errors'
import { HomePage } from './pages/HomePage'
import { NewTaskPage } from './pages/NewTaskPage'
import { PastPage } from './pages/PastPage'
import { UpcomingPage } from './pages/UpcomingPage'

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => auth.token !== null)
  const [error, setError] = useState<{ message: string; path: string } | null>(null)
  const location = useLocation()

  const handleError = useCallback(
    (err: unknown) => {
      if (err instanceof UnauthorizedError) setLoggedIn(false)
      else setError({ message: err instanceof Error ? err.message : 'Something went wrong', path: location.pathname })
    },
    [location.pathname],
  )

  if (!loggedIn) return <Login onSuccess={() => setLoggedIn(true)} />

  return (
    <ErrorContext value={handleError}>
      <main className="card">
        <header className="app-header">
          <h1>Task Manager</h1>
          <nav>
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/upcoming">Upcoming</NavLink>
            <NavLink to="/past">Past</NavLink>
            <NavLink to="/new" className="nav-new">
              + New task
            </NavLink>
            <button
              className="link"
              onClick={() => {
                auth.clear()
                setLoggedIn(false)
              }}
            >
              Log out
            </button>
          </nav>
        </header>
        {/* Errors are scoped to the page they happened on. */}
        {error && error.path === location.pathname && (
          <p className="error" role="alert">
            {error.message}{' '}
            <button className="link" onClick={() => setError(null)}>
              Dismiss
            </button>
          </p>
        )}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/upcoming" element={<UpcomingPage />} />
          <Route path="/past" element={<PastPage />} />
          <Route path="/new" element={<NewTaskPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </ErrorContext>
  )
}
