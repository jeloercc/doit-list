import { useAuth } from '../contexts/AuthContext.jsx';
import Logoff from '../features/Logoff.jsx';
import Navigation from './Navigation.jsx';
import styles from './Header.module.css';

// Display the app title and authentication controls
function Header() {
  const { email, isAuthenticated } = useAuth();

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Do It List</h1>

      {/* Display navigation links */}
      <Navigation />

      {/* Display user information when authenticated */}
      {isAuthenticated && (
        <div  className={styles.userInfo}>
          <p>{email}</p>
          <Logoff />
        </div>
      )}
    </header>
  );
}

export default Header;