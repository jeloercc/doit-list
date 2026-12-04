import { useSearchParams } from 'react-router';

function StatusFilter() {
  // Access the URL search parameters
  const [searchParams, setSearchParams] = useSearchParams();

  // Get the current status filter
  const currentStatus = searchParams.get('status') || 'all';

  // Update the status filter in the URL
  const handleStatusChange = (status) => {
    const nextParams = new URLSearchParams(searchParams);

    if (status === 'all') {
      // Remove the status parameter for all todos
      nextParams.delete('status');
    } else {
      nextParams.set('status', status);
    }

    // Reset pagination when the filter changes
    nextParams.set('page', '0');

    // Set the default limit if it does not exist
    if (!nextParams.get('limit')) {
      nextParams.set('limit', '99');
    }

    // Update the URL search parameters
    setSearchParams(nextParams);
  };

  return (
    <div>
      {/* Select todos by status */}
      <label htmlFor="statusFilter">Show:</label>

      <select
        id="statusFilter"
        value={currentStatus}
        onChange={(event) => handleStatusChange(event.target.value)}
      >
        <option value="all">All Todos</option>
        <option value="active">Active Todos</option>
        <option value="completed">Completed Todos</option>
      </select>
    </div>
  );
}

export default StatusFilter;