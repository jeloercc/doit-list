import { NavLink } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';
import styles from './Navigation.module.css';

function Navigation() {
  // Access the authentication status
  const { isAuthenticated } = useAuth();

  // Style the active navigation link
  const navLinkClass = ({ isActive }) =>
    `${styles.navLink} ${isActive ? styles.active : ''}`;

  return (
    <nav>
      <ul className={styles.navList}>
        {/* Public navigation */}
        <li>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
        </li>

        {/* Navigation based on authentication */}
        {isAuthenticated ? (
          <>
            <li>
              <NavLink to="/todos" className={navLinkClass}>
                Todos
              </NavLink>
            </li>

            <li>
              <NavLink to="/profile" className={navLinkClass}>
                Profile
              </NavLink>
            </li>
          </>
        ) : (
          <li>
            <NavLink to="/login" className={navLinkClass}>
              Login
            </NavLink>
          </li>
        )}
      </ul>
    </nav>
  );
}

export default Navigation;