import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '@/hooks/useNotifications';
import { NotificationItem } from './NotificationItem';
import { NotificationDto, NotificationType } from '@/types/notification';
import { NotificationStatus } from '@/types/notification';
import { useLanguage } from '@/contexts/LanguageContext';

interface NotificationDropdownProps {
  onClose: () => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ onClose }) => {
  const { isRTL } = useLanguage();
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    isLoading
  } = useNotifications();

  const handleNotificationClick = async (notification: NotificationDto) => {
    if (notification.status === NotificationStatus.Unread) {
      try {
        await markAsRead(notification.id);
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    }
    
    // Navigate based on notification type
    if (notification.type === NotificationType.FamilyInvitation && notification.relatedEntityId) {
      // Parse the data field to get familyId
      let familyId: string | null = null;
      try {
        if (notification.data) {
          const data = JSON.parse(notification.data);
          familyId = data.familyId;
        }
      } catch (e) {
        console.error('Failed to parse notification data:', e);
      }
      
      if (familyId) {
        navigate(`/family/invitation/${notification.relatedEntityId}?familyId=${familyId}`);
      } else {
        console.warn('Family ID not found in notification data');
      }
    }
    // Add more navigation cases for other notification types here
    
    onClose();
  };

  return (
    <div className={`absolute ${isRTL ? 'left-0' : 'right-0'} mt-2 w-80 sm:w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-[600px] flex flex-col`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex justify-between items-center flex-shrink-0">
        <h3 className="font-semibold text-gray-900">
          {isRTL ? 'الإشعارات' : 'Notifications'}
        </h3>
        {unreadCount > 0 && (
          <button
            onClick={async () => {
              try {
                await markAllAsRead();
              } catch (error) {
                console.error('Failed to mark all as read:', error);
              }
            }}
            className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
          >
            {isRTL ? 'تعليم الكل كمقروء' : 'Mark all as read'}
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="overflow-y-auto flex-1">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="text-gray-500 mt-2 text-sm">
              {isRTL ? 'جاري التحميل...' : 'Loading...'}
            </p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <span className="material-symbols-outlined text-4xl text-gray-300 mb-2 block">
              notifications_off
            </span>
            <p className="text-sm">
              {isRTL ? 'لا توجد إشعارات' : 'No notifications'}
            </p>
          </div>
        ) : (
          notifications.map(notification => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onClick={() => handleNotificationClick(notification)}
              onDelete={async () => {
                try {
                  await deleteNotification(notification.id);
                } catch (error) {
                  console.error('Failed to delete notification:', error);
                }
              }}
            />
          ))
        )}
      </div>
    </div>
  );
};

