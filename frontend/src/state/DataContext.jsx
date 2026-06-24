import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 2,
    total: 0,
    totalPages: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchItems = useCallback(async ({ page = 1, limit = 2, q = '', signal } = {}) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit)
      });

      if (q) {
        params.set('q', q);
      }

      const res = await fetch(`/api/items?${params.toString()}`, { signal });

      if (!res.ok) {
        throw new Error('Failed to fetch items');
      }

      const json = await res.json();
      setItems(json.items);
      setPagination({
        page: json.page,
        limit: json.limit,
        total: json.total,
        totalPages: json.totalPages
      });
    } catch (err) {
      if (err.name === 'AbortError') {
        return;
      }

      setError(err.message);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <DataContext.Provider value={{ items, pagination, loading, error, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
