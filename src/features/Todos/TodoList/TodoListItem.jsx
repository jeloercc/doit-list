import { useState } from 'react';
import TextInputWithLabel from '../../../shared/TextInputWithLabel';
// Import validation helper to reuse it for the Update button
import { isValidTodoTitle } from '../../../utils/todoValidation';
import styles from './TodoListItem.module.css';
import buttonStyles from '../../../shared/Button.module.css';

// Add onCompleteTodo to the props using destructuring
// Receive onDeleteTodo to handle todo deletion
function TodoListItem({
  todo,
  onCompleteTodo,
  onUpdateTodo,
  onDeleteTodo
}) {
  // Add a state variable isEditing and its associated state update function
  const [isEditing, setIsEditing] = useState(false);

  // Create a new state variable, workingTitle and its associated state update function
  const [workingTitle, setWorkingTitle] = useState(todo.title);

  // Create a handleCancel event helper
  const handleCancel = () => {
    // resets the workingTitle to todo.title
    setWorkingTitle(todo.title);
    setIsEditing(false);
  };

  // Create a handleEdit event helper
  const handleEdit = (event) => {
    // uses the event.target.value to update the workingTitle state value
    setWorkingTitle(event.target.value);
  };

  // Create a helper function, handleUpdate
  const handleUpdate = (event) => {
    // Prevent the default form submission behavior
    event.preventDefault();

    // Validate the todo title before submitting
    if (!isEditing || !isValidTodoTitle(workingTitle)) return;

    // Update the todo with the validated title
    onUpdateTodo({ ...todo, title: workingTitle.trim() });
    setIsEditing(false);
  };

  return (
    <li className={styles.todoItem}>
      {/* Add an onSubmit handler to the form element and pass it handleUpdate */}
      <form className={styles.todoForm} onSubmit={handleUpdate}>
        {isEditing ? (
          <>
            <TextInputWithLabel
              value={workingTitle}
              onChange={handleEdit}
            />

            {/* Apply secondary button styles */}
            <button
              className={`${buttonStyles.button} ${buttonStyles.secondary}`}
              type="button"
              onClick={handleCancel}
            >
              Cancel
            </button>

            {/* Apply primary button styles */}
            <button
              className={`${buttonStyles.button} ${buttonStyles.primary}`}
              type="button"
              onClick={handleUpdate}
              disabled={!isValidTodoTitle(workingTitle)}
            >
              Update
            </button>
          </>
        ) : (
          <>
            {/* Display the styled checkbox */}
            <label className={styles.checkboxLabel}>
              <input
                className={styles.checkbox}
                type="checkbox"
                id={`checkbox${todo.id}`}
                aria-label={`Completion status for ${todo.title}`}
                checked={todo.isCompleted}
                onChange={() => onCompleteTodo(todo.id)}
              />
            </label>

            {/* Apply completed styles conditionally */}
            <button
              type="button"
              className={`${styles.todoTitle} ${todo.isCompleted ? styles.completed : ''}`}
              onClick={() => setIsEditing(true)}
            >
              {todo.title}
            </button>

            {/* Delete the selected todo using its ID */}
            <button
              type="button"
              className={`${buttonStyles.button} ${buttonStyles.secondary}`}
              onClick={() => onDeleteTodo(todo.id)}
              aria-label={`Delete ${todo.title}`}
            >
              Delete
            </button>
          </>
        )}
      </form>
    </li>
  );
}

export default TodoListItem;