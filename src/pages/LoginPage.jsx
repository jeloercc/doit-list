import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';
import errorStyles from '../shared/Error.module.css';
import inputStyles from '../shared/Input.module.css';
import buttonStyles from '../shared/Button.module.css';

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
        setAuthError('Unable to log in. Please check your credentials and try again.');
      }
    } catch {
      setAuthError('Unable to log in. Please try again later.');
    } finally {
      // Stop the loading state
      setIsLoggingOn(false);
    }
  };

  return (
    <div>
      <h2>Log On</h2>

      {/* Display authentication errors */}
      {authError && (
        <p className={errorStyles.error} role="alert">
          {authError}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        {/* Email input */}
        <label className={inputStyles.label} htmlFor="email">Email</label>
        <input
          className={inputStyles.input}
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          maxLength={254}
          required
        />

        {/* Password input */}
        <label className={inputStyles.label} htmlFor="password">Password</label>
        <input
          className={inputStyles.input}
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          maxLength={128}
          required
        />

        {/* Disable the button while logging on */}
        <button
          className={`${buttonStyles.button} ${buttonStyles.primary}`}
          type="submit"
          disabled={isLoggingOn}
        >
          {isLoggingOn ? 'Logging in...' : 'Log On'}
        </button>
      </form>
    </div>
  );
}

export default LoginPage;