import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notification, setNotification] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    setNotification({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!notification) return undefined;
    const timer = window.setTimeout(() => setNotification(null), 2800);
    return () => window.clearTimeout(timer);
  }, [notification]);

  return (
    <NotificationContext.Provider value={notify}>
      {children}
      {notification && (
        <div className={`toast-notification ${notification.type}`} role="status" aria-live="polite">
          <span className="toast-icon">✓</span>
          <span>{notification.message}</span>
          <button type="button" className="toast-close" onClick={() => setNotification(null)} aria-label="Close notification">×</button>
        </div>
      )}
    </NotificationContext.Provider>
  );
}

export function useNotify() {
  const notify = useContext(NotificationContext);
  if (!notify) throw new Error('useNotify must be used inside NotificationProvider');
  return notify;
}
