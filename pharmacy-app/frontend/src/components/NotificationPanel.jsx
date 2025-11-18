import React, { useState, useEffect } from 'react';
import { Bell, X, Package, Calendar, AlertTriangle } from 'lucide-react';
import api from '../api/axios';

export default function NotificationPanel() {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch real notifications from the backend
  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const fetchNotifications = async () => {
    if (loading) return;
    
    setLoading(true);
    try {
      // Fetch different types of notifications
      const [expiredResponse, nearExpiryResponse, medicinesResponse] = await Promise.all([
        api.get('/api/notifications/expired'),
        api.get('/api/notifications/near-expiry'),
        api.get('/api/medicines?availableOnly=true')
      ]);

      const expiredNotifications = expiredResponse.data.map(item => ({
        id: `expired-${item.id}`,
        type: 'EXPIRY',
        message: `🚨 ${item.medicineName} (Batch: ${item.batchNumber}) expired on ${new Date(item.expiryDate).toLocaleDateString()}. Immediate disposal required!`,
        timestamp: new Date(item.createdAt),
        read: false,
        severity: 'CRITICAL'
      }));

      const nearExpiryNotifications = nearExpiryResponse.data.map(item => ({
        id: `near-expiry-${item.id}`,
        type: 'EXPIRY',
        message: `⚠️ ${item.medicineName} (Batch: ${item.batchNumber}) expires on ${new Date(item.expiryDate).toLocaleDateString()} (${item.daysUntilExpiry} days)`,
        timestamp: new Date(),
        read: false,
        severity: 'WARNING'
      }));

      // Find low stock medicines (quantity <= 10) - using the correct threshold
      const lowStockMedicines = medicinesResponse.data.filter(medicine => medicine.quantity <= 10);
      const lowStockNotifications = lowStockMedicines.map(medicine => ({
        id: `low-stock-${medicine.id}`,
        type: 'STOCK',
        message: `📦 Low stock alert: ${medicine.name} quantity is ${medicine.quantity} (threshold: 10)`,
        timestamp: new Date(),
        read: false,
        severity: medicine.quantity === 0 ? 'CRITICAL' : 'WARNING'
      }));

      // Combine all notifications
      const allNotifications = [
        ...expiredNotifications,
        ...nearExpiryNotifications,
        ...lowStockNotifications
      ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

      setNotifications(allNotifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      // Even in case of error, we should not show the false mock data
      // Instead, show an empty array or a proper error message
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = (id) => {
    setNotifications(notifications.map(notification => 
      notification.id === id ? { ...notification, read: true } : notification
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(notification => ({ ...notification, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-gray-100"
      >
        <Bell className="w-5 h-5 text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border z-50">
          <div className="p-4 border-b">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">Notifications</h3>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            {unreadCount > 0 && (
              <button 
                onClick={markAllAsRead}
                className="text-sm text-blue-600 hover:text-blue-800 mt-2"
              >
                Mark all as read
              </button>
            )}
            <button 
              onClick={fetchNotifications}
              disabled={loading}
              className="text-sm text-gray-600 hover:text-gray-800 mt-1 flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-gray-600 mr-1"></div>
                  Refreshing...
                </>
              ) : (
                'Refresh'
              )}
            </button>
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                {loading ? 'Loading notifications...' : 'No notifications'}
              </div>
            ) : (
              notifications.map(notification => (
                <div 
                  key={notification.id} 
                  className={`p-4 border-b ${notification.read ? 'bg-white' : 'bg-blue-50'}`}
                >
                  <div className="flex items-start space-x-3">
                    <div className="mt-1">
                      {notification.type === 'STOCK' ? (
                        <Package className="w-4 h-4 text-blue-500" />
                      ) : (
                        <Calendar className="w-4 h-4 text-orange-500" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">
                        {notification.severity === 'CRITICAL' && (
                          <AlertTriangle className="inline w-4 h-4 text-red-500 mr-1" />
                        )}
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(notification.timestamp).toLocaleString()}
                      </p>
                    </div>
                    {!notification.read && (
                      <button 
                        onClick={() => markAsRead(notification.id)}
                        className="text-xs text-blue-600 hover:text-blue-800"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}