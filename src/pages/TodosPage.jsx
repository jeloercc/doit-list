import { useReducer, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import TodoList from '../features/Todos/TodoList/TodoList.jsx';
import TodoForm from '../features/Todos/TodoForm.jsx';
import SortBy from '../shared/SortBy.jsx';
import StatusFilter from '../shared/StatusFilter.jsx';
import FilterInput from '../shared/FilterInput.jsx';
import useDebounce from '../utils/useDebounce.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import {
  todoReducer,
  initialTodoState,
  TODO_ACTIONS
} from '../reducers/todoReducer.js';
import loadingStyles from '../shared/Loading.module.css';
import errorStyles from '../shared/Error.module.css';
import buttonStyles from '../shared/Button.module.css';

function TodosPage() {
  // Access the authentication token
  const { token } = useAuth();

  // Access URL search parameters
  const [searchParams, setSearchParams] = useSearchParams();

  // Get status and pagination values from the URL
  const statusFilter = searchParams.get('status') || 'all';
  const pageParam = parseInt(searchParams.get('page') ?? '0', 10);
  const limitParam = parseInt(searchParams.get('limit') ?? '99', 10);

  // Validate pagination values
  const page = Number.isFinite(pageParam) && pageParam >= 0
    ? pageParam
    : 0;

  const limit = Number.isFinite(limitParam) && limitParam > 0
    ? limitParam
    : 99;

  // Manage todo state with a reducer
  const [state, dispatch] = useReducer(todoReducer, initialTodoState);

  // Extract values from the reducer state
  const {
    todoList,
    error,
    filterError,
    isTodoListLoading,
    sortBy,
    sortDirection,
    filterTerm,
    dataVersion,
    hasNext
  } = state;

  // Delay search updates by 300 milliseconds
  const debouncedFilterTerm = useDebounce(filterTerm, 300);

  // Fetch todos when authentication, sorting, search, or pagination changes
  useEffect(() => {
    async function fetchTodos() {
      dispatch({
        type: TODO_ACTIONS.FETCH_START
      });

      try {
        // Build query parameters with sorting and pagination
        const paramsObject = {
          sortBy,
          sortDirection,
          // Convert zero-based pagination to one-based API pagination
          page: String(page + 1),
          limit: String(limit)
        };

        // Include the search term if it exists
        if (debouncedFilterTerm) {
          paramsObject.find = debouncedFilterTerm;
        }

        const params = new URLSearchParams(paramsObject);

        // Request todos from the API
        const response = await fetch(`/api/tasks?${params.toString()}`, {
          method: 'GET',
          headers: {
            'X-CSRF-TOKEN': token
          },
          credentials: 'include'
        });

        // Handle unsuccessful responses
        if (!response.ok) {
          if (response.status === 401) {
            throw new Error('Unauthorized');
          }

          throw new Error('Failed to fetch todos');
        }

        const data = await response.json();

        // Store todos and pagination information from the API
        dispatch({
          type: TODO_ACTIONS.FETCH_SUCCESS,
          payload: {
            todos: data.tasks,
            hasNext: data.pagination?.hasNext ?? false
          }
        });

      } catch {
        // Check whether the error is related to filtering
        const isFilterError = Boolean(
          debouncedFilterTerm ||
          sortBy !== 'createdAt' ||
          sortDirection !== 'desc'
        );

        dispatch({
          type: TODO_ACTIONS.FETCH_ERROR,
          payload: {
            isFilterError,
            message: isFilterError
              ? 'Unable to filter or sort todos. Please try again.'
              : 'Unable to load todos. Please try again.'
          }
        });
      }
    }

    // Only fetch todos when a token exists
    if (token) {
      fetchTodos();
    }
  }, [token, sortBy, sortDirection, debouncedFilterTerm, page, limit]);

  // Update the search term
  function handleFilterChange(newTerm) {
    dispatch({
      type: TODO_ACTIONS.SET_FILTER,
      payload: newTerm
    });
  }

  // Update the sorting field
  function handleSortByChange(newSortBy) {
    dispatch({
      type: TODO_ACTIONS.SET_SORT,
      payload: {
        sortBy: newSortBy,
        sortDirection
      }
    });
  }

  // Update the sorting direction
  function handleSortDirectionChange(newDirection) {
    dispatch({
      type: TODO_ACTIONS.SET_SORT,
      payload: {
        sortBy,
        sortDirection: newDirection
      }
    });
  }

  // Update pagination in the URL
  function handlePageChange(nextPage) {
    const safePage = Math.max(0, nextPage);
    const nextParams = new URLSearchParams(searchParams);

    // Preserve existing parameters and update pagination
    nextParams.set('page', String(safePage));
    nextParams.set('limit', String(limit));

    setSearchParams(nextParams);
  }

  // Create a new todo
  async function addTodo(todoTitle) {
    const newTodo = {
      id: Date.now(),
      title: todoTitle,
      isCompleted: false
    };

    // Optimistically add the new todo
    dispatch({
      type: TODO_ACTIONS.ADD_TODO_START,
      payload: {
        newTodo
      }
    });

    try {
      // Save the new todo to the API
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': token
        },
        credentials: 'include',
        body: JSON.stringify({
          title: todoTitle,
          isCompleted: false
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create todo');
      }

      const savedTodo = await response.json();

      // Replace the temporary todo
      dispatch({
        type: TODO_ACTIONS.ADD_TODO_SUCCESS,
        payload: {
          tempId: newTodo.id,
          savedTodo
        }
      });

    } catch {
      // Remove the temporary todo if the request fails
      dispatch({
        type: TODO_ACTIONS.ADD_TODO_ERROR,
        payload: {
          tempId: newTodo.id,
          message: 'Unable to add todo. Please try again.'
        }
      });
    }
  }

  // Toggle the todo completion status
  async function completeTodo(id) {
    // Save the previous todo for rollback
    const previousTodo = todoList.find(todo => todo.id === id);

    if (!previousTodo) {
      return;
    }

    // Reverse the current completion status
    const isCompleted = !previousTodo.isCompleted;

    // Optimistically update the completion status
    dispatch({
      type: TODO_ACTIONS.COMPLETE_TODO_START,
      payload: {
        id,
        isCompleted
      }
    });

    try {
      // Save the new completion status to the API
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': token
        },
        credentials: 'include',
        body: JSON.stringify({
          isCompleted
        })
      });

      // Handle unsuccessful responses
      if (!response.ok) {
        throw new Error('Failed to update completion status');
      }

      // Confirm the successful update
      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_SUCCESS
      });

    } catch {
      // Restore the previous todo if the request fails
      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_ERROR,
        payload: {
          previousTodo,
          message: 'Unable to update todo status. Please try again.'
        }
      });
    }
  }

  // Update an existing todo
  async function updateTodo(editedTodo) {
    // Save the previous todo for rollback
    const previousTodo = todoList.find(
      todo => todo.id === editedTodo.id
    );

    if (!previousTodo) {
      return;
    }

    // Optimistically update the todo
    dispatch({
      type: TODO_ACTIONS.UPDATE_TODO_START,
      payload: {
        editedTodo
      }
    });

    try {
      // Save the updated todo to the API
      const response = await fetch(`/api/tasks/${editedTodo.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': token
        },
        credentials: 'include',
        body: JSON.stringify({
          title: editedTodo.title,
          isCompleted: editedTodo.isCompleted
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update todo');
      }

      // Confirm the successful update
      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_SUCCESS
      });

    } catch {
      // Restore the previous todo if the update fails
      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_ERROR,
        payload: {
          previousTodo,
          message: 'Unable to update todo. Please try again.'
        }
      });
    }
  }

  // Delete an existing todo
  async function deleteTodo(id) {
    try {
      // Send the delete request to the API
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
        headers: {
          'X-CSRF-TOKEN': token
        },
        credentials: 'include'
      });

      // Handle unsuccessful responses
      if (!response.ok) {
        throw new Error('Failed to delete todo');
      }

      // Remove the todo after the API confirms deletion
      dispatch({
        type: TODO_ACTIONS.DELETE_TODO_SUCCESS,
        payload: {
          id
        }
      });

    } catch {
      // Keep the todo and display an error if deletion fails
      dispatch({
        type: TODO_ACTIONS.DELETE_TODO_ERROR,
        payload: {
          message: 'Unable to delete todo. Please try again.'
        }
      });
    }
  }

  return (
    <div>
      {/* Display general API errors */}
      {error && (
        <div className={errorStyles.error}>
          <p role="alert">{error}</p>
          <button
            className={`${buttonStyles.button} ${buttonStyles.secondary}`}
            type="button"
            onClick={() => dispatch({
              type: TODO_ACTIONS.CLEAR_ERROR
            })}
          >
            Clear Error
          </button>
        </div>
      )}

      {/* Display filtering and sorting errors */}
      {filterError && (
        <div className={errorStyles.error}>
          <p role="alert">{filterError}</p>

          <button
            className={`${buttonStyles.button} ${buttonStyles.secondary}`}
            type="button"
            onClick={() => dispatch({
              type: TODO_ACTIONS.CLEAR_FILTER_ERROR
            })}
          >
            Clear Filter Error
          </button>

          <button
            className={`${buttonStyles.button} ${buttonStyles.secondary}`}
            type="button"
            onClick={() => dispatch({
              type: TODO_ACTIONS.RESET_FILTERS
            })}
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Display loading state */}
      {isTodoListLoading && (
        <p className={loadingStyles.loading} role="status">
          Loading todos...
        </p>
      )}

      {/* Server-side sorting options */}
      <SortBy
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortByChange={handleSortByChange}
        onSortDirectionChange={handleSortDirectionChange}
      />

      {/* URL-based status filter */}
      <StatusFilter />

      {/* Search todos by title */}
      <FilterInput
        filterTerm={filterTerm}
        onFilterChange={handleFilterChange}
      />

      {/* Add new todos */}
      <TodoForm onAddTodo={addTodo} />

      {/* Display todos and mutation handlers */}
      <TodoList
        todoList={todoList}
        dataVersion={dataVersion}
        onCompleteTodo={completeTodo}
        onUpdateTodo={updateTodo}
        onDeleteTodo={deleteTodo}
        statusFilter={statusFilter}
      />

      {/* Pagination controls */}
      <div>
        <button
          className={`${buttonStyles.button} ${buttonStyles.secondary}`}
          type="button"
          onClick={() => handlePageChange(page - 1)}
          disabled={page === 0}
        >
          Previous
        </button>

        <span>Page {page + 1}</span>

        <button
          className={`${buttonStyles.button} ${buttonStyles.secondary}`}
          type="button"
          onClick={() => handlePageChange(page + 1)}
          disabled={!hasNext || isTodoListLoading}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default TodosPage;