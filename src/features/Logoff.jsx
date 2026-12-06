import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';
import errorStyles from '../shared/Error.module.css';
import buttonStyles from '../shared/Button.module.css';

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
      setError('Unable to log out. Please try again.');
      setIsLoggingOff(false);
    }
  }

  return (
    <div>
      {/* Display logout errors */}
      {error && (
        <p className={errorStyles.error} role="alert">
          {error}
        </p>
      )}

      {/* Disable the button while logging out */}
      <button
        className={`${buttonStyles.button} ${buttonStyles.secondary}`}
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