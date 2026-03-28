import { Navigate } from 'react-router-dom'
import { isLoggedIn } from '../utils/auth'

// Wraps any admin page — redirects to login if not authenticated
export default function ProtectedRoute({ children }) {
  if (!isLoggedIn()) {
    return <Navigate to="/admin/login" replace />
  }
  return children
}