import './App.css';
import Header from './shared/Header.jsx';
import TodosPage from './features/Todos/TodosPage.jsx';
import Logon from './features/Logon.jsx';
import { useAuth } from './contexts/AuthContext.jsx';

function App() {
  // Access the authentication context
  const { isAuthenticated } = useAuth();

  return (
    <div>
      {/* Display the application header */}
      <Header />

      {/* Display the page based on authentication status */}
      {isAuthenticated ? (
        <TodosPage />
      ) : (
        <Logon />
      )}
    </div>
  );
}

export default App;