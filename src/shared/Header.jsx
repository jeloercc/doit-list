import { useAuth } from '../contexts/AuthContext.jsx';
import Logoff from '../features/Logoff.jsx';
import Navigation from './Navigation.jsx';

// Display the app title and authentication controls
function Header() {
  const { email, isAuthenticated } = useAuth();

  return (
    <header>
      <h1>Do It List</h1>

      {/* Display navigation links */}
      <Navigation />

      {/* Display user information when authenticated */}
      {isAuthenticated && (
        <div>
          <p>{email}</p>
          <Logoff />
        </div>
      )}
    </header>
  );
}

export default Header;