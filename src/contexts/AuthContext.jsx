import { createContext, useContext, useState } from 'react';

// Share authentication data across components
const AuthContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  // Make sure the hook is used inside the provider
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}

export function AuthProvider({ children }) {
  // Recover the user's session after refreshing the page
  const [email, setEmail] = useState(
    () => sessionStorage.getItem('email') || ''
  );

  const [token, setToken] = useState(
    () => sessionStorage.getItem('csrfToken') || ''
  );

  // Handle user login
  async function login(userEmail, password) {
    try {
      const response = await fetch('/api/users/logon', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          email: userEmail,
          password
        })
      });

      const data = await response.json();

      // Make sure the server returns the required authentication data
      if (response.status !== 200 || !data.email || !data.csrfToken) {
        throw new Error(data.message || 'Failed to log in');
      }

      setEmail(data.email);
      setToken(data.csrfToken);

      // Save the session so the user stays logged in after a refresh
      sessionStorage.setItem('email', data.email);
      sessionStorage.setItem('csrfToken', data.csrfToken);

      return { success: true };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Handle user logout
  async function logout() {
    try {
      const response = await fetch('/api/users/logoff', {
        method: 'POST',
        headers: {
          'X-CSRF-TOKEN': token
        },
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Failed to log out');
      }

      return { success: true };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };

    } finally {
      // Clear the local session even if the server request fails
      setEmail('');
      setToken('');

      sessionStorage.removeItem('email');
      sessionStorage.removeItem('csrfToken');
    }
  }

  // Make authentication data and functions available to other components
  const contextValue = {
    email,
    token,
    isAuthenticated: !!token,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}