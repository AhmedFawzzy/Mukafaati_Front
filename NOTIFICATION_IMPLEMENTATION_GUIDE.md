# Notification System Implementation Guide

## 📋 Table of Contents
1. [Overview](#overview)
2. [API Endpoints](#api-endpoints)
3. [SignalR Real-Time Integration](#signalr-real-time-integration)
4. [Frontend Implementation](#frontend-implementation)
5. [Data Structures](#data-structures)
6. [Error Handling](#error-handling)
7. [Best Practices](#best-practices)

---

## Overview

The notification system provides **in-app notifications** for users. It consists of:
- **REST API** - For fetching, marking as read, and deleting notifications
- **SignalR Hub** - For real-time notification delivery
- **Database Storage** - All notifications are persisted for offline access

### Key Features
- ✅ Real-time notifications via WebSocket (SignalR)
- ✅ Persistent storage in database
- ✅ Support for multiple notification types
- ✅ Bilingual support (English/Arabic)
- ✅ Read/Unread status tracking
- ✅ Pagination support

---

## API Endpoints

### Base URL
```
/api/notifications
```

All endpoints require authentication (Bearer token in Authorization header).

### 1. Get All Notifications

**Endpoint:** `GET /api/notifications`

**Query Parameters:**
- `unreadOnly` (boolean, optional): Filter to show only unread notifications
- `page` (number, optional): Page number (default: 1)
- `pageSize` (number, optional): Items per page (default: 20)

**Response:**
```json
{
  "isSuccess": true,
  "message": "Notifications retrieved successfully",
  "arabicMessage": "تم استرجاع الإشعارات بنجاح",
  "data": [
    {
      "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "title": "New Family Invitation",
      "message": "John Doe has invited you to join their family: The Smith Family",
      "arabicTitle": "دعوة عائلية جديدة",
      "arabicMessage": "John Doe دعاك للانضمام إلى عائلته: The Smith Family",
      "type": 1,
      "status": 1,
      "readAt": null,
      "relatedEntityId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "relatedEntityType": "FamilyInvitation",
      "data": "{\"familyId\":\"...\",\"familyName\":\"...\",\"invitationCode\":\"...\"}",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

**Example Request:**
```typescript
// Get all notifications
const response = await api.get('/notifications');

// Get only unread notifications
const unreadResponse = await api.get('/notifications?unreadOnly=true');

// Get with pagination
const paginatedResponse = await api.get('/notifications?page=1&pageSize=10');
```

---

### 2. Get Unread Count

**Endpoint:** `GET /api/notifications/unread/count`

**Response:**
```json
{
  "isSuccess": true,
  "message": "Unread count retrieved successfully",
  "arabicMessage": "تم استرجاع عدد الإشعارات غير المقروءة بنجاح",
  "data": 5
}
```

**Example Request:**
```typescript
const response = await api.get('/notifications/unread/count');
const unreadCount = response.data.data; // 5
```

---

### 3. Mark Notification as Read

**Endpoint:** `PUT /api/notifications/{notificationId}/read`

**Response:**
```json
{
  "isSuccess": true,
  "message": "Notification marked as read",
  "arabicMessage": "تم تمييز الإشعار كمقروء",
  "data": {
    "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "title": "New Family Invitation",
    "message": "...",
    "status": 2,
    "readAt": "2024-01-15T10:35:00Z",
    ...
  }
}
```

**Example Request:**
```typescript
const notificationId = "3fa85f64-5717-4562-b3fc-2c963f66afa6";
const response = await api.put(`/notifications/${notificationId}/read`);
```

---

### 4. Mark All Notifications as Read

**Endpoint:** `PUT /api/notifications/read-all`

**Response:**
```json
{
  "isSuccess": true,
  "message": "All notifications marked as read",
  "arabicMessage": "تم تمييز جميع الإشعارات كمقروءة",
  "data": null
}
```

**Example Request:**
```typescript
const response = await api.put('/notifications/read-all');
```

---

### 5. Delete Notification

**Endpoint:** `DELETE /api/notifications/{notificationId}`

**Response:**
```json
{
  "isSuccess": true,
  "message": "Notification deleted successfully",
  "arabicMessage": "تم حذف الإشعار بنجاح",
  "data": null
}
```

**Example Request:**
```typescript
const notificationId = "3fa85f64-5717-4562-b3fc-2c963f66afa6";
const response = await api.delete(`/notifications/${notificationId}`);
```

---

## SignalR Real-Time Integration

### Connection Setup

**Hub URL:** `/hubs/notifications`

**Connection Requirements:**
- User must be authenticated (JWT token)
- Token should be passed in connection options

### Installation

```bash
npm install @microsoft/signalr
```

### TypeScript Implementation

```typescript
import * as signalR from '@microsoft/signalr';

class NotificationService {
  private connection: signalR.HubConnection | null = null;

  // Initialize SignalR connection
  async connect(token: string): Promise<void> {
    this.connection = new signalR.HubConnectionBuilder()
      .withUrl('/hubs/notifications', {
        accessTokenFactory: () => token,
        // For CORS support
        skipNegotiation: false,
        transport: signalR.HttpTransportType.WebSockets
      })
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: retryContext => {
          // Exponential backoff: 0s, 2s, 10s, 30s, then 30s
          if (retryContext.previousRetryCount === 0) return 0;
          if (retryContext.previousRetryCount === 1) return 2000;
          if (retryContext.previousRetryCount === 2) return 10000;
          return 30000;
        }
      })
      .build();

    // Listen for notifications
    this.connection.on('ReceiveNotification', (notification) => {
      this.handleNotification(notification);
    });

    // Connection event handlers
    this.connection.onclose((error) => {
      console.error('SignalR connection closed:', error);
      // Implement reconnection logic if needed
    });

    this.connection.onreconnecting((error) => {
      console.warn('SignalR reconnecting:', error);
    });

    this.connection.onreconnected((connectionId) => {
      console.log('SignalR reconnected:', connectionId);
    });

    // Start connection
    try {
      await this.connection.start();
      console.log('SignalR connected successfully');
    } catch (error) {
      console.error('SignalR connection failed:', error);
      throw error;
    }
  }

  // Handle incoming notification
  private handleNotification(notification: NotificationDto): void {
    // Emit event or update state
    // Example: Using React Context, Redux, or EventEmitter
    window.dispatchEvent(new CustomEvent('notification-received', {
      detail: notification
    }));
  }

  // Disconnect
  async disconnect(): Promise<void> {
    if (this.connection) {
      await this.connection.stop();
      this.connection = null;
    }
  }

  // Check connection state
  getConnectionState(): signalR.HubConnectionState {
    return this.connection?.state || signalR.HubConnectionState.Disconnected;
  }
}

export const notificationService = new NotificationService();
```

### React Hook Example

```typescript
import { useEffect, useState } from 'react';
import { notificationService } from './services/notificationService';
import { useAuth } from './contexts/AuthContext';

export const useNotifications = () => {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!token) return;

    // Connect to SignalR
    notificationService.connect(token)
      .then(() => setIsConnected(true))
      .catch(error => console.error('Failed to connect:', error));

    // Listen for notifications
    const handleNotification = (event: CustomEvent<NotificationDto>) => {
      const notification = event.detail;
      setNotifications(prev => [notification, ...prev]);
      setUnreadCount(prev => prev + 1);
    };

    window.addEventListener('notification-received', handleNotification as EventListener);

    // Load initial notifications
    loadNotifications();
    loadUnreadCount();

    // Cleanup
    return () => {
      window.removeEventListener('notification-received', handleNotification as EventListener);
      notificationService.disconnect();
    };
  }, [token]);

  const loadNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      setNotifications(response.data.data);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  };

  const loadUnreadCount = async () => {
    try {
      const response = await api.get('/notifications/unread/count');
      setUnreadCount(response.data.data);
    } catch (error) {
      console.error('Failed to load unread count:', error);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await api.put(`/notifications/${notificationId}/read`);
      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, status: 2, readAt: new Date().toISOString() } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev =>
        prev.map(n => ({ ...n, status: 2, readAt: new Date().toISOString() }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      await api.delete(`/notifications/${notificationId}`);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      // Update unread count if notification was unread
      const notification = notifications.find(n => n.id === notificationId);
      if (notification && notification.status === 1) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  return {
    notifications,
    unreadCount,
    isConnected,
    loadNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refreshUnreadCount: loadUnreadCount
  };
};
```

---

## Frontend Implementation

### TypeScript Types

```typescript
// types/notification.ts

export enum NotificationType {
  FamilyInvitation = 1,
  InvitationAccepted = 2,
  InvitationRejected = 3,
  TaskAssigned = 4,
  TaskCompleted = 5,
  TaskApproved = 6,
  TaskRejected = 7,
  RewardEarned = 8,
  RewardRedeemed = 9,
  FamilyMemberAdded = 10,
  FamilyMemberRemoved = 11,
  AchievementUnlocked = 12,
  SystemAlert = 13
}

export enum NotificationStatus {
  Unread = 1,
  Read = 2
}

export interface NotificationDto {
  id: string;
  title: string;
  message: string;
  arabicTitle?: string | null;
  arabicMessage?: string | null;
  type: NotificationType;
  status: NotificationStatus;
  readAt?: string | null;
  relatedEntityId?: string | null;
  relatedEntityType?: string | null;
  data?: string | null; // JSON string
  createdAt: string;
}

export interface NotificationData {
  familyId?: string;
  familyName?: string;
  invitationCode?: string;
  taskId?: string;
  taskTitle?: string;
  rewardId?: string;
  rewardName?: string;
  // Add other fields as needed
}
```

### React Component Example

```typescript
// components/NotificationBell.tsx
import React, { useState } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationDropdown } from './NotificationDropdown';

export const NotificationBell: React.FC = () => {
  const { unreadCount, isConnected } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-gray-900"
      >
        <span className="material-symbols-outlined">notifications</span>
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
        {!isConnected && (
          <span className="absolute bottom-0 right-0 w-2 h-2 bg-yellow-500 rounded-full" title="Disconnected" />
        )}
      </button>
      {isOpen && <NotificationDropdown onClose={() => setIsOpen(false)} />}
    </div>
  );
};
```

```typescript
// components/NotificationDropdown.tsx
import React from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationItem } from './NotificationItem';
import { NotificationDto } from '../types/notification';

interface NotificationDropdownProps {
  onClose: () => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ onClose }) => {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
  } = useNotifications();

  const handleNotificationClick = (notification: NotificationDto) => {
    if (notification.status === 1) {
      markAsRead(notification.id);
    }
    // Navigate to related entity if needed
    if (notification.relatedEntityType === 'FamilyInvitation') {
      // Navigate to invitation page
    }
  };

  return (
    <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center">
        <h3 className="font-semibold text-gray-900">Notifications</h3>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Mark all as read
          </button>
        )}
      </div>
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            No notifications
          </div>
        ) : (
          notifications.map(notification => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onClick={() => handleNotificationClick(notification)}
              onDelete={() => deleteNotification(notification.id)}
            />
          ))
        )}
      </div>
    </div>
  );
};
```

```typescript
// components/NotificationItem.tsx
import React from 'react';
import { NotificationDto, NotificationType } from '../types/notification';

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
  const isUnread = notification.status === 1;
  const isRTL = document.documentElement.dir === 'rtl';

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case NotificationType.FamilyInvitation:
        return 'group_add';
      case NotificationType.TaskAssigned:
        return 'assignment';
      case NotificationType.TaskCompleted:
        return 'check_circle';
      case NotificationType.RewardEarned:
        return 'stars';
      default:
        return 'notifications';
    }
  };

  return (
    <div
      className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
        isUnread ? 'bg-blue-50' : ''
      }`}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-full ${
          isUnread ? 'bg-blue-100' : 'bg-gray-100'
        }`}>
          <span className="material-symbols-outlined text-lg">
            {getIcon(notification.type)}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <h4 className={`text-sm font-medium ${
                isUnread ? 'text-gray-900' : 'text-gray-700'
              }`}>
                {isRTL && notification.arabicTitle
                  ? notification.arabicTitle
                  : notification.title}
              </h4>
              <p className="text-xs text-gray-600 mt-1">
                {isRTL && notification.arabicMessage
                  ? notification.arabicMessage
                  : notification.message}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(notification.createdAt).toLocaleString()}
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
          className="text-gray-400 hover:text-gray-600"
        >
          <span className="material-symbols-outlined text-sm">close</span>
        </button>
      </div>
    </div>
  );
};
```

---

## Data Structures

### Notification Type Enum

| Value | Type | Description |
|-------|------|-------------|
| 1 | FamilyInvitation | New family invitation received |
| 2 | InvitationAccepted | Invitation was accepted |
| 3 | InvitationRejected | Invitation was rejected |
| 4 | TaskAssigned | New task assigned |
| 5 | TaskCompleted | Task was completed |
| 6 | TaskApproved | Task was approved |
| 7 | TaskRejected | Task was rejected |
| 8 | RewardEarned | Reward points earned |
| 9 | RewardRedeemed | Reward was redeemed |
| 10 | FamilyMemberAdded | New family member added |
| 11 | FamilyMemberRemoved | Family member removed |
| 12 | AchievementUnlocked | Achievement unlocked |
| 13 | SystemAlert | System alert/announcement |

### Notification Status Enum

| Value | Status | Description |
|-------|--------|-------------|
| 1 | Unread | Notification has not been read |
| 2 | Read | Notification has been read |

### Notification Data Field

The `data` field contains JSON string with additional information:

```typescript
// For FamilyInvitation type
{
  "familyId": "uuid",
  "familyName": "The Smith Family",
  "invitationCode": "ABC123XYZ"
}

// For TaskAssigned type
{
  "taskId": "uuid",
  "taskTitle": "Complete homework"
}

// Parse the data field
const notificationData: NotificationData = JSON.parse(notification.data || '{}');
```

---

## Error Handling

### API Error Response Format

```json
{
  "isSuccess": false,
  "message": "Error message in English",
  "arabicMessage": "رسالة الخطأ بالعربية",
  "data": null
}
```

### Common HTTP Status Codes

- `200 OK` - Success
- `400 Bad Request` - Invalid request
- `401 Unauthorized` - Authentication required
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

### Error Handling Example

```typescript
try {
  const response = await api.get('/notifications');
  if (response.data.isSuccess) {
    // Handle success
  } else {
    // Handle API error
    console.error(response.data.message);
  }
} catch (error: any) {
  if (error.response) {
    // Server responded with error
    console.error('API Error:', error.response.data.message);
  } else if (error.request) {
    // Request made but no response
    console.error('Network Error:', error.message);
  } else {
    // Something else happened
    console.error('Error:', error.message);
  }
}
```

---

## Best Practices

### 1. Connection Management
- ✅ Connect to SignalR when user logs in
- ✅ Disconnect when user logs out
- ✅ Handle reconnection automatically
- ✅ Show connection status indicator

### 2. State Management
- ✅ Keep notifications in global state (Context/Redux)
- ✅ Sync with API periodically (every 30 seconds)
- ✅ Update unread count in real-time

### 3. User Experience
- ✅ Show notification badge with unread count
- ✅ Play sound/vibration for new notifications (optional)
- ✅ Show toast notification for new real-time notifications
- ✅ Support RTL for Arabic content
- ✅ Group notifications by type or date

### 4. Performance
- ✅ Implement pagination for notification list
- ✅ Lazy load older notifications
- ✅ Cache notifications locally
- ✅ Debounce API calls when marking as read

### 5. Accessibility
- ✅ Add ARIA labels for screen readers
- ✅ Support keyboard navigation
- ✅ Provide clear visual indicators for unread notifications

---

## Testing Checklist

- [ ] SignalR connection establishes successfully
- [ ] Notifications received in real-time
- [ ] Notifications persist in database
- [ ] Unread count updates correctly
- [ ] Mark as read works
- [ ] Mark all as read works
- [ ] Delete notification works
- [ ] Pagination works correctly
- [ ] Filter by unread works
- [ ] Reconnection after disconnect works
- [ ] Arabic content displays correctly
- [ ] Error handling works for all scenarios

---

## Support

For questions or issues, please contact the backend team or refer to the API documentation at `/swagger`.

---

**Last Updated:** January 2024
**Version:** 1.0.0

