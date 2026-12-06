import styles from './Input.module.css';

// Controlled input component for searching todos
function FilterInput({ filterTerm, onFilterChange }) {
  return (
    <div>
      {/* Accessible label for the search input */}
      <label className={styles.label} htmlFor="filterInput">Search todos:</label>

      {/* Update the search term when the user types */}
      <input
        className={styles.input}
        id="filterInput"
        type="text"
        value={filterTerm}
        onChange={(e) => onFilterChange(e.target.value)}
        placeholder="Search by title..."
        maxLength={100}
      />
    </div>
  );
}

export default FilterInput;