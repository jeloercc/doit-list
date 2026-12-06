import { useMemo } from 'react';
import TodoListItem from './TodoListItem.jsx';
import emptyStyles from '../../../shared/EmptyState.module.css';
import styles from './TodoList.module.css';

function TodoList({
  todoList,
  dataVersion,
  onCompleteTodo,
  onUpdateTodo,
  onDeleteTodo,
  statusFilter
}) {
  // Recalculate todos when the list, version, or status changes
  const filteredTodoList = useMemo(() => {
    let filteredTodos;

    // Filter todos based on the selected status
    switch (statusFilter) {
      case 'completed':
        filteredTodos = todoList.filter(todo => todo.isCompleted);
        break;

      case 'active':
        filteredTodos = todoList.filter(todo => !todo.isCompleted);
        break;

      case 'all':
      default:
        filteredTodos = todoList;
        break;
    }

    // Return the filtered todos and current data version
    return {
      version: dataVersion,
      todos: filteredTodos
    };
  }, [todoList, dataVersion, statusFilter]);

  // Display an empty message based on the selected status
  const getEmptyMessage = () => {
    switch (statusFilter) {
      case 'completed':
        return 'No completed todos yet.';

      case 'active':
        return 'No active todos. Add a todo above to get started.';

      case 'all':
      default:
        return 'Add todo above to get started.';
    }
  };

  return (
    // Display a message when there are no matching todos
    filteredTodoList.todos.length === 0 ? (
      <p className={emptyStyles.empty}>
        {getEmptyMessage()}
      </p>
    ) : (
      // Render matching todos and pass their action handlers
      <ul className={styles.todoList}>
        {filteredTodoList.todos.map(todo => (
          <TodoListItem
            key={todo.id}
            todo={todo}
            onCompleteTodo={onCompleteTodo}
            onUpdateTodo={onUpdateTodo}
            onDeleteTodo={onDeleteTodo}
          />
        ))}
      </ul>
    )
  );
}

export default TodoList;