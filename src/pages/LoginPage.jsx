import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';

function LoginPage() {
  // Access the authentication context
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Preserve the original destination and URL parameters
  const previousLocation = location.state?.from;

  const from = previousLocation
   ? `${previousLocation.pathname}${previousLocation.search || ''}${previousLocation.hash || ''}`
    : '/todos';

  // Store the form values
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Store authentication errors and loading state
  const [authError, setAuthError] = useState('');
  const [isLoggingOn, setIsLoggingOn] = useState(false);

  // Redirect after successful authentication
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Handle the login form submission
  const handleSubmit = async (event) => {
    event.preventDefault();

    setIsLoggingOn(true);
    setAuthError('');

    try {
      // Authenticate using the context
      const result = await login(email, password);

      // Display authentication errors
      if (!result.success) {
        setAuthError(`Authentication failed: ${result.error}`);
      }
    } catch (error) {
      setAuthError(`Error: ${error.message}`);
    } finally {
      // Stop the loading state
      setIsLoggingOn(false);
    }
  };

  return (
    <div>
      <h2>Log On</h2>

      {/* Display authentication errors */}
      {authError && <p>{authError}</p>}

      <form onSubmit={handleSubmit}>
        {/* Email input */}
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        {/* Password input */}
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        {/* Disable the button while logging on */}
        <button type="submit" disabled={isLoggingOn}>
          {isLoggingOn ? 'Logging in...' : 'Log On'}
        </button>
      </form>
    </div>
  );
}

export default LoginPage;