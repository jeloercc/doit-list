import styles from './Input.module.css';

// Component for selecting the sorting field and direction
function SortBy({
  sortBy,
  sortDirection,
  onSortByChange,
  onSortDirectionChange
}) {
  return (
    <div>
      {/* Select the field used to sort todos */}
      <div>
        <label className={styles.label} htmlFor="sortBy">Sort by</label>
        <select
          className={styles.input}
          id="sortBy"
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value)}
        >
          <option value="createdAt">Created At</option>
          <option value="title">Title</option>
        </select>
      </div>

      {/* Select ascending or descending order */}
      <div>
        <label className={styles.label} htmlFor="sortDirection">Order</label>
        <select
          className={styles.input}
          id="sortDirection"
          value={sortDirection}
          onChange={(e) => onSortDirectionChange(e.target.value)}
        >
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>
    </div>
  );
}

export default SortBy;