import React from 'react';
import { NotificationDto, NotificationType, NotificationStatus } from '@/types/notification';
import { useLanguage } from '@/contexts/LanguageContext';

interface NotificationItemProps {
  notification: NotificationDto;
  onClick: () => void;
  onDelete: () => void;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onClick,
  onDelete
}) => {
  const { isRTL } = useLanguage();
  const isUnread = notification.status === NotificationStatus.Unread;

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case NotificationType.FamilyInvitation:
        return 'group_add';
      case NotificationType.InvitationAccepted:
        return 'check_circle';
      case NotificationType.InvitationRejected:
        return 'cancel';
      case NotificationType.TaskAssigned:
        return 'assignment';
      case NotificationType.TaskCompleted:
        return 'check_circle';
      case NotificationType.TaskApproved:
        return 'thumb_up';
      case NotificationType.TaskRejected:
        return 'thumb_down';
      case NotificationType.RewardEarned:
        return 'stars';
      case NotificationType.RewardRedeemed:
        return 'card_giftcard';
      case NotificationType.FamilyMemberAdded:
        return 'person_add';
      case NotificationType.FamilyMemberRemoved:
        return 'person_remove';
      case NotificationType.AchievementUnlocked:
        return 'emoji_events';
      case NotificationType.SystemAlert:
        return 'info';
      default:
        return 'notifications';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div
      className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
        isUnread ? 'bg-blue-50' : ''
      }`}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-full flex-shrink-0 ${
          isUnread ? 'bg-blue-100' : 'bg-gray-100'
        }`}>
          <span className="material-symbols-outlined text-lg text-gray-700">
            {getIcon(notification.type)}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h4 className={`text-sm font-medium ${
                isUnread ? 'text-gray-900' : 'text-gray-700'
              }`}>
                {isRTL && notification.arabicTitle
                  ? notification.arabicTitle
                  : notification.title}
              </h4>
              <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                {isRTL && notification.arabicMessage
                  ? notification.arabicMessage
                  : notification.message}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {formatDate(notification.createdAt)}
              </p>
            </div>
            {isUnread && (
              <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1" />
            )}
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="text-gray-400 hover:text-gray-600 flex-shrink-0 transition-colors"
          aria-label="Delete notification"
        >
          <span className="material-symbols-outlined text-sm">close</span>
        </button>
      </div>
    </div>
  );
};

