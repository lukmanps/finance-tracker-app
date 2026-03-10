import { useState, useEffect } from 'react';
import { initDatabase } from '../database/database';

/**
 * Hook to initialize the database on app startup.
 * Returns { isReady, error } so the app can show a loading state.
 */
const useDatabase = () => {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const init = async () => {
      try {
        await initDatabase();
        setIsReady(true);
      } catch (err) {
        console.error('Database init error:', err);
        setError(err.message);
      }
    };
    init();
  }, []);

  return { isReady, error };
};

export default useDatabase;
