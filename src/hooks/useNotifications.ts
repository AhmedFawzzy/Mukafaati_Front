import { useEffect, useState, useCallback } from 'react';
import { apiService } from '@/services/api';
import { notificationService } from '@/services/notificationService';
import { useAuth } from '@/contexts/AuthContext';
import { NotificationDto, NotificationStatus } from '@/types/notification';

export const useNotifications = () => {
  const { token, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Load notifications from API
  const loadNotifications = useCallback(async (unreadOnly = false) => {
    try {
      setIsLoading(true);
      const data = await apiService.getNotifications({
        unreadOnly,
        page: 1,
        pageSize: 20
      });
      setNotifications(data);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load unread count
  const loadUnreadCount = useCallback(async () => {
    try {
      const count = await apiService.getUnreadNotificationCount();
      setUnreadCount(count);
    } catch (error) {
      console.error('Failed to load unread count:', error);
    }
  }, []);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      const updated = await apiService.markNotificationAsRead(notificationId);
      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? updated : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark as read:', error);
      throw error;
    }
  }, []);

  // Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    try {
      await apiService.markAllNotificationsAsRead();
      setNotifications(prev =>
        prev.map(n => ({ ...n, status: NotificationStatus.Read, readAt: new Date().toISOString() }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
      throw error;
    }
  }, []);

  // Delete notification
  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      await apiService.deleteNotification(notificationId);
      const notification = notifications.find(n => n.id === notificationId);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      // Update unread count if notification was unread
      if (notification && notification.status === NotificationStatus.Unread) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Failed to delete notification:', error);
      throw error;
    }
  }, [notifications]);

  // Initialize SignalR connection and load notifications
  useEffect(() => {
    if (!isAuthenticated || !token) {
      return;
    }

    // Connect to SignalR
    notificationService.connect(token)
      .then(() => {
        setIsConnected(true);
      })
      .catch(error => {
        console.error('Failed to connect to SignalR:', error);
        setIsConnected(false);
      });

    // Listen for real-time notifications
    const handleNotification = (event: Event) => {
      const customEvent = event as CustomEvent<NotificationDto>;
      const notification = customEvent.detail;
      
      // Add new notification to the beginning of the list
      setNotifications(prev => [notification, ...prev]);
      
      // Update unread count if notification is unread
      if (notification.status === NotificationStatus.Unread) {
        setUnreadCount(prev => prev + 1);
      }
    };

    window.addEventListener('notification-received', handleNotification);

    // Load initial notifications
    loadNotifications();
    loadUnreadCount();

    // Check connection state periodically
    const checkConnection = setInterval(() => {
      setIsConnected(notificationService.isConnected());
    }, 5000);

    // Cleanup
    return () => {
      window.removeEventListener('notification-received', handleNotification);
      notificationService.disconnect();
      clearInterval(checkConnection);
    };
  }, [token, isAuthenticated, loadNotifications, loadUnreadCount]);

  return {
    notifications,
    unreadCount,
    isConnected,
    isLoading,
    loadNotifications,
    loadUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refreshUnreadCount: loadUnreadCount
  };
};

