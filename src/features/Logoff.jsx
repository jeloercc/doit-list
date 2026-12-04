import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';

// Display the logout button
function Logoff() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Store logout loading and error states
  const [isLoggingOff, setIsLoggingOff] = useState(false);
  const [error, setError] = useState('');

  // Handle user logout
  async function handleLogoff() {
    setIsLoggingOff(true);
    setError('');

    const result = await logout();

    if (result.success) {
      // Redirect to the login page
      navigate('/login');
    } else {
      setError(result.error);
      setIsLoggingOff(false);
    }
  }

  return (
    <div>
      {/* Display logout errors */}
      {error && <p>{error}</p>}

      {/* Disable the button while logging out */}
      <button
        type="button"
        onClick={handleLogoff}
        disabled={isLoggingOff}
      >
        {isLoggingOff ? 'Logging out...' : 'Log Out'}
      </button>
    </div>
  );
}

export default Logoff;