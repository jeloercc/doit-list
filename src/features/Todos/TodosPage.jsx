import { useReducer, useEffect } from 'react';
import TodoList from './TodoList/TodoList.jsx';
import TodoForm from './TodoForm.jsx';
import SortBy from '../../shared/SortBy.jsx';
import FilterInput from '../../shared/FilterInput.jsx';
import useDebounce from '../../utils/useDebounce.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import {
  todoReducer,
  initialTodoState,
  TODO_ACTIONS
} from '../../reducers/todoReducer.js';

function TodosPage() {
  // Access the authentication token
  const { token } = useAuth();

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
    dataVersion
  } = state;

  // Delay search updates by 300 milliseconds
  const debouncedFilterTerm = useDebounce(filterTerm, 300);

  // Fetch todos when authentication, sorting, or search changes
  useEffect(() => {
    async function fetchTodos() {
      dispatch({
        type: TODO_ACTIONS.FETCH_START
      });

      try {
        // Build query parameters
        const paramsObject = {
          sortBy,
          sortDirection,
          limit: 100
        };

        if (debouncedFilterTerm) {
          paramsObject.find = debouncedFilterTerm;
        }

        const params = new URLSearchParams(paramsObject);

        // Request todos from the API
        const response = await fetch(`/api/tasks?${params}`, {
          headers: {
            'X-CSRF-TOKEN': token
          },
          credentials: 'include'
        });

        if (!response.ok) {
          if (response.status === 401) {
            throw new Error('Unauthorized');
          }

          throw new Error('Failed to fetch todos');
        }

        const data = await response.json();

        // Store the todos received from the API
        dispatch({
          type: TODO_ACTIONS.FETCH_SUCCESS,
          payload: {
            todos: data.tasks
          }
        });

      } catch (error) {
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
              ? `Error filtering/sorting todos: ${error.message}`
              : `Error fetching todos: ${error.message}`
          }
        });
      }
    }

    // Only fetch todos when a token exists
    if (token) {
      fetchTodos();
    }
  }, [token, sortBy, sortDirection, debouncedFilterTerm]);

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

    } catch (error) {
      // Remove the temporary todo if the request fails
      dispatch({
        type: TODO_ACTIONS.ADD_TODO_ERROR,
        payload: {
          tempId: newTodo.id,
          message: error.message
        }
      });
    }
  }

  // Mark a todo as completed
  async function completeTodo(id) {
    // Save the previous todo for rollback
    const previousTodo = todoList.find(todo => todo.id === id);

    if (!previousTodo) {
      return;
    }

    // Optimistically complete the todo
    dispatch({
      type: TODO_ACTIONS.COMPLETE_TODO_START,
      payload: {
        id
      }
    });

    try {
      // Save the completed status to the API
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': token
        },
        credentials: 'include',
        body: JSON.stringify({
          isCompleted: true
        })
      });

      if (!response.ok) {
        throw new Error('Failed to complete todo');
      }

      // Confirm the successful update
      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_SUCCESS
      });

    } catch (error) {
      // Restore the previous todo
      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_ERROR,
        payload: {
          previousTodo,
          message: error.message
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

    } catch (error) {
      // Restore the previous todo
      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_ERROR,
        payload: {
          previousTodo,
          message: error.message
        }
      });
    }
  }

  return (
    <div>
      {/* Display general API errors */}
      {error && (
        <div>
          <p>{error}</p>
          <button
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
        <div>
          <p>{filterError}</p>

          <button
            type="button"
            onClick={() => dispatch({
              type: TODO_ACTIONS.CLEAR_FILTER_ERROR
            })}
          >
            Clear Filter Error
          </button>

          <button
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
      {isTodoListLoading && <p>Loading todos...</p>}

      {/* Server-side sorting options */}
      <SortBy
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortByChange={handleSortByChange}
        onSortDirectionChange={handleSortDirectionChange}
      />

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
      />
    </div>
  );
}

export default TodosPage;