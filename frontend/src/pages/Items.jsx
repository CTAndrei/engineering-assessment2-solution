import React, { useEffect, useState } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import { List } from 'react-window';

function ItemRow({ index, style, items }) {
  const item = items[index];

  return (
    <div style={style}>
      <Link to={'/items/' + item.id}>{item.name}</Link>
    </div>
  );
}

function Items() {
  const { items, pagination, loading, error, fetchItems } = useData();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const limit = 2;

  useEffect(() => {
    const controller = new AbortController();

    fetchItems({ page, limit, q: query, signal: controller.signal }).catch(console.error);

    return () => {
      controller.abort();
    };
  }, [fetchItems, page, query]);

  const handleSearchChange = (event) => {
    setQuery(event.target.value);
    setPage(1);
  };

  return (
    <div style={{ padding: 16 }}>
      <label>
        Search items:{' '}
        <input
          type="search"
          value={query}
          onChange={handleSearchChange}
          placeholder="Search by name"
        />
      </label>

      {loading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && items.length === 0 && <p>No items found.</p>}

      {!loading && !error && items.length > 0 && (
        <List
          rowComponent={ItemRow}
          rowCount={items.length}
          rowHeight={36}
          rowProps={{ items }}
          style={{ height: 160, width: 360 }}
        />
      )}

      <div>
        <button
          type="button"
          onClick={() => setPage(currentPage => currentPage - 1)}
          disabled={page <= 1 || loading}
        >
          Previous
        </button>
        <span>
          {' '}Page {pagination.page} of {pagination.totalPages || 1}{' '}
        </span>
        <button
          type="button"
          onClick={() => setPage(currentPage => currentPage + 1)}
          disabled={page >= pagination.totalPages || loading}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Items;
