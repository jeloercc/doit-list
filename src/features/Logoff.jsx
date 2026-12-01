import { useAuth } from '../contexts/AuthContext.jsx';

// Display the logout button
function Logoff() {
  const { logout } = useAuth();

  return (
    <button type="button" onClick={logout}>
      Log Out
    </button>
  );
}

export default Logoff;