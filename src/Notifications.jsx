
import { useEffect, useState } from "react";

const STORAGE_KEY = "hubNotifications";

function getNotifications() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export default function Notifications({ onNavigate }) {
  const [notifications, setNotifications] = useState(getNotifications);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    function updateNotifications() {
      setNotifications(getNotifications());
    }

    window.addEventListener("hub-notification-update", updateNotifications);
    window.addEventListener("storage", updateNotifications);

    return () => {
      window.removeEventListener("hub-notification-update", updateNotifications);
      window.removeEventListener("storage", updateNotifications);
    };
  }, []);

  const unreadCount = notifications.filter(item => !item.read).length;

  function saveNotifications(updated) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setNotifications(updated);
    window.dispatchEvent(new Event("hub-notification-update"));
  }

  function markAsRead(id) {
    const updated = notifications.map(item =>
      item.id === id ? { ...item, read: true } : item
    );

    saveNotifications(updated);
  }

  function markAllAsRead() {
    saveNotifications(
      notifications.map(item => ({ ...item, read: true }))
    );
  }

  function clearAll() {
    saveNotifications([]);
  }

  function openNotification(item) {
    markAsRead(item.id);
    setIsOpen(false);
    onNavigate(item.category);
  }

  return (
    <div className="notification-wrapper">
      <button
        className="notification-bell"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        🔔
        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <div>
              <h3>Notifications</h3>
              <small>{unreadCount} unread notifications</small>
            </div>

            <button
              className="notification-close"
              onClick={() => setIsOpen(false)}
            >
              ✕
            </button>
          </div>

          {notifications.length > 0 ? (
            <>
              <div className="notification-actions">
                <button onClick={markAllAsRead}>
                  Mark all as read
                </button>

                <button onClick={clearAll}>
                  Clear All
                </button>
              </div>

              <div className="notification-list">
                {notifications.map(item => (
                  <button
                    key={item.id}
                    className={`notification-item ${item.read ? "read" : "unread"}`}
                    onClick={() => openNotification(item)}
                  >
                    <span className="notification-icon">
                      {item.category === "Jobs"
                        ? "💼"
                        : item.category === "Scholarships"
                          ? "🎓"
                          : "💻"}
                    </span>

                    <span className="notification-content">
                      <strong>New {item.category} Added!</strong>
                      <span>{item.title}</span>
                      <small>{item.date}</small>
                    </span>

                    {!item.read && (
                      <span className="notification-dot"></span>
                    )}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="notification-empty">
              <span>🔔</span>
              <h4>No notifications yet</h4>
              <p>New opportunities will appear here.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
