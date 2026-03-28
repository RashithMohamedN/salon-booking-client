// Save token to localStorage after login
export const saveToken = (token) => {
  localStorage.setItem('adminToken', token)
}

// Get token for API calls
export const getToken = () => {
  return localStorage.getItem('adminToken')
}

// Remove token on logout
export const removeToken = () => {
  localStorage.removeItem('adminToken')
}

// Check if admin is logged in
export const isLoggedIn = () => {
  return !!localStorage.getItem('adminToken')
}