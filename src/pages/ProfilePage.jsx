import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import loadingStyles from '../shared/Loading.module.css';
import errorStyles from '../shared/Error.module.css';

function ProfilePage() {
  // Access user authentication data
  const { email, token } = useAuth();

  // Store todo statistics
  const [todoStats, setTodoStats] = useState({
    total: 0,
    completed: 0,
    active: 0
  });

  // Store loading and error states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch todo statistics when the token changes
  useEffect(() => {
    async function fetchTodoStats() {
      if (!token) return;

      try {
        setLoading(true);
        setError('');

        // Initialize pagination and todo statistics
        let page = 1;
        let hasNext = true;
        let total = 0;
        let completed = 0;

        // Fetch all pages of todos from the API
        while (hasNext) {
          const response = await fetch(
            `/api/tasks?page=${page}&limit=99`,
            {
              method: 'GET',
              headers: {
                'X-CSRF-TOKEN': token
              },
              credentials: 'include'
            }
          );

          // Handle unsuccessful responses
          if (response.status === 401) {
            throw new Error('Unauthorized');
          }

          if (!response.ok) {
            throw new Error('Failed to fetch todos');
          }

          const data = await response.json();

          // Accumulate statistics from the current page
          total += data.tasks.length;
          completed += data.tasks.filter(
            (todo) => todo.isCompleted
          ).length;

          // Check whether another page is available
          hasNext = data.pagination?.hasNext ?? false;
          page++;
        }

        // Calculate active todos
        const active = total - completed;

        // Update todo statistics
        setTodoStats({ total, completed, active });

      } catch {
        setError('Unable to load statistics. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    fetchTodoStats();
  }, [token]);

  // Calculate the completion percentage
  const completionRate = todoStats.total > 0
    ? Math.round((todoStats.completed / todoStats.total) * 100)
    : 0;

  return (
    <div>
      <h2>User Profile</h2>

      {/* Display user information */}
      <section>
        <h3>Account Information</h3>
        <p>Email: {email}</p>
        <p>Status: {token ? 'Authenticated' : 'Not authenticated'}</p>
      </section>

      {/* Display todo statistics */}
      <section>
        <h3>Todo Statistics</h3>

      {loading && (
       <p className={loadingStyles.loading} role="status">
          Loading statistics...
       </p>
      )}

      {error && (
        <p className={errorStyles.error} role="alert">
          {error}
        </p>
      )}

      {!loading && !error && (
        <div>
          <p>Total Todos: {todoStats.total}</p>
          <p>Completed Todos: {todoStats.completed}</p>
          <p>Active Todos: {todoStats.active}</p>

          {todoStats.total > 0 && (
             <p>Completion Rate: {completionRate}%</p>
           )}
          </div>
        )}
      </section>
    </div>
  );
}

export default ProfilePage;