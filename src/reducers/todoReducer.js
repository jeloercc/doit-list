export const TODO_ACTIONS = {
  // Fetch operations
  FETCH_START: 'FETCH_START',
  FETCH_SUCCESS: 'FETCH_SUCCESS',
  FETCH_ERROR: 'FETCH_ERROR',

  // Complete and uncomplete todo operations
  COMPLETE_TODO_START: 'COMPLETE_TODO_START',
  COMPLETE_TODO_SUCCESS: 'COMPLETE_TODO_SUCCESS',
  COMPLETE_TODO_ERROR: 'COMPLETE_TODO_ERROR',

  // Add todo operations
  ADD_TODO_START: 'ADD_TODO_START',
  ADD_TODO_SUCCESS: 'ADD_TODO_SUCCESS',
  ADD_TODO_ERROR: 'ADD_TODO_ERROR',

  // Update todo operations
  UPDATE_TODO_START: 'UPDATE_TODO_START',
  UPDATE_TODO_SUCCESS: 'UPDATE_TODO_SUCCESS',
  UPDATE_TODO_ERROR: 'UPDATE_TODO_ERROR',

  // Delete todo operations
  DELETE_TODO_SUCCESS: 'DELETE_TODO_SUCCESS',
  DELETE_TODO_ERROR: 'DELETE_TODO_ERROR',

  // UI operations
  SET_SORT: 'SET_SORT',
  SET_FILTER: 'SET_FILTER',
  CLEAR_ERROR: 'CLEAR_ERROR',
  CLEAR_FILTER_ERROR: 'CLEAR_FILTER_ERROR',
  RESET_FILTERS: 'RESET_FILTERS',
};

// Initial todo state
export const initialTodoState = {
  todoList: [],
  error: '',
  filterError: '',
  isTodoListLoading: false,
  sortBy: 'createdAt',
  sortDirection: 'desc',
  filterTerm: '',
  dataVersion: 0,

  // Track whether another page is available
  hasNext: false,
};

// Manage todo state updates
export function todoReducer(state, action) {
  switch (action.type) {
    // Start loading todos and clear previous errors
    case TODO_ACTIONS.FETCH_START:
      return {
        ...state,
        isTodoListLoading: true,
        error: '',
        filterError: '',
      };

    // Store todos and pagination information from the API
    case TODO_ACTIONS.FETCH_SUCCESS:
      return {
        ...state,
        todoList: action.payload.todos,
        hasNext: action.payload.hasNext ?? false,
        isTodoListLoading: false,
        error: '',
        filterError: '',
      };

    // Handle general and filtering errors
    case TODO_ACTIONS.FETCH_ERROR:
      return {
        ...state,
        isTodoListLoading: false,
        error: action.payload.isFilterError
          ? ''
          : action.payload.message,
        filterError: action.payload.isFilterError
          ? action.payload.message
          : '',
      };

    // Add a temporary todo before the API responds
    case TODO_ACTIONS.ADD_TODO_START:
      return {
        ...state,
        todoList: [action.payload.newTodo, ...state.todoList],
        error: '',
      };

    // Replace the temporary todo with the saved todo
    case TODO_ACTIONS.ADD_TODO_SUCCESS:
      return {
        ...state,
        todoList: state.todoList.map(todo =>
          todo.id === action.payload.tempId
            ? action.payload.savedTodo
            : todo
        ),
        dataVersion: state.dataVersion + 1,
      };

    // Remove the temporary todo if the API request fails
    case TODO_ACTIONS.ADD_TODO_ERROR:
      return {
        ...state,
        todoList: state.todoList.filter(todo =>
          todo.id !== action.payload.tempId
        ),
        error: action.payload.message,
      };

    // Optimistically update the todo completion status
    case TODO_ACTIONS.COMPLETE_TODO_START:
      return {
        ...state,
        todoList: state.todoList.map(todo =>
          todo.id === action.payload.id
            ? {
                ...todo,
                isCompleted: action.payload.isCompleted
              }
            : todo
        ),
        error: '',
      };

    // Invalidate cache after changing the completion status
    case TODO_ACTIONS.COMPLETE_TODO_SUCCESS:
      return {
        ...state,
        dataVersion: state.dataVersion + 1,
      };

    // Restore the previous todo if the API request fails
    case TODO_ACTIONS.COMPLETE_TODO_ERROR:
      return {
        ...state,
        todoList: state.todoList.map(todo =>
          todo.id === action.payload.previousTodo.id
            ? action.payload.previousTodo
            : todo
        ),
        error: action.payload.message,
      };

    // Optimistically update a todo
    case TODO_ACTIONS.UPDATE_TODO_START:
      return {
        ...state,
        todoList: state.todoList.map(todo =>
          todo.id === action.payload.editedTodo.id
            ? { ...todo, ...action.payload.editedTodo }
            : todo
        ),
        error: '',
      };

    // Invalidate cache after updating a todo
    case TODO_ACTIONS.UPDATE_TODO_SUCCESS:
      return {
        ...state,
        dataVersion: state.dataVersion + 1,
      };

    // Restore the previous todo if the update fails
    case TODO_ACTIONS.UPDATE_TODO_ERROR:
      return {
        ...state,
        todoList: state.todoList.map(todo =>
          todo.id === action.payload.previousTodo.id
            ? action.payload.previousTodo
            : todo
        ),
        error: action.payload.message,
      };

    // Remove the todo after the API confirms deletion
    case TODO_ACTIONS.DELETE_TODO_SUCCESS:
      return {
        ...state,
        todoList: state.todoList.filter(todo =>
          todo.id !== action.payload.id
        ),
        dataVersion: state.dataVersion + 1,
        error: '',
      };

    // Keep the todo in the list if deletion fails
    case TODO_ACTIONS.DELETE_TODO_ERROR:
      return {
        ...state,
        error: action.payload.message,
      };

    // Update sorting options
    case TODO_ACTIONS.SET_SORT:
      return {
        ...state,
        sortBy: action.payload.sortBy,
        sortDirection: action.payload.sortDirection,
      };

    // Update the search term
    case TODO_ACTIONS.SET_FILTER:
      return {
        ...state,
        filterTerm: action.payload,
      };

    // Clear general errors
    case TODO_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: '',
      };

    // Clear filtering and sorting errors
    case TODO_ACTIONS.CLEAR_FILTER_ERROR:
      return {
        ...state,
        filterError: '',
      };

    // Reset search and sorting options
    case TODO_ACTIONS.RESET_FILTERS:
      return {
        ...state,
        filterTerm: initialTodoState.filterTerm,
        sortBy: initialTodoState.sortBy,
        sortDirection: initialTodoState.sortDirection,
        filterError: '',
      };

    // Handle unknown action types
    default:
      throw new Error(`Unknown action type: ${action.type}`);
  }
}