import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';

function RequireAuth({ children }) {
  // Check the authentication status
  const { isAuthenticated } = useAuth();

  // Access the current location and navigation
  const location = useLocation();
  const navigate = useNavigate();

  // Redirect unauthenticated users to the login page
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: { from: location },
        replace: true
      });
    }
  }, [isAuthenticated, location, navigate]);

  // Display a loading message while redirecting
  if (!isAuthenticated) {
    return <p>Redirecting to login...</p>;
  }

  // Render the protected component
  return children;
}

export default RequireAuth;