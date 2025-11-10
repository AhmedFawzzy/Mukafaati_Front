# Notification System - Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### 1. Install SignalR Package
```bash
npm install @microsoft/signalr
```

### 2. Create Notification Service
```typescript
// services/notificationService.ts
import * as signalR from '@microsoft/signalr';

const connection = new signalR.HubConnectionBuilder()
  .withUrl('/hubs/notifications', {
    accessTokenFactory: () => localStorage.getItem('token') || ''
  })
  .withAutomaticReconnect()
  .build();

connection.on('ReceiveNotification', (notification) => {
  // Handle notification
  console.log('New notification:', notification);
});

await connection.start();
```

### 3. Create React Hook
```typescript
// hooks/useNotifications.ts
import { useEffect, useState } from 'react';
import api from '../services/api';

export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    loadNotifications();
    loadUnreadCount();
  }, []);

  const loadNotifications = async () => {
    const res = await api.get('/notifications');
    setNotifications(res.data.data);
  };

  const loadUnreadCount = async () => {
    const res = await api.get('/notifications/unread/count');
    setUnreadCount(res.data.data);
  };

  return { notifications, unreadCount, loadNotifications };
};
```

### 4. Display Notification Bell
```typescript
// components/NotificationBell.tsx
import { useNotifications } from '../hooks/useNotifications';

export const NotificationBell = () => {
  const { unreadCount } = useNotifications();

  return (
    <button className="relative">
      <span>🔔</span>
      {unreadCount > 0 && (
        <span className="badge">{unreadCount}</span>
      )}
    </button>
  );
};
```

## 📡 API Endpoints Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get all notifications |
| GET | `/api/notifications/unread/count` | Get unread count |
| PUT | `/api/notifications/{id}/read` | Mark as read |
| PUT | `/api/notifications/read-all` | Mark all as read |
| DELETE | `/api/notifications/{id}` | Delete notification |

## 🔌 SignalR Connection

**Hub URL:** `/hubs/notifications`  
**Event Name:** `ReceiveNotification`

## 📦 Notification Object Structure

```typescript
{
  id: string;
  title: string;
  message: string;
  arabicTitle?: string;
  arabicMessage?: string;
  type: number; // 1-13 (see NotificationType enum)
  status: number; // 1=Unread, 2=Read
  readAt?: string;
  relatedEntityId?: string;
  relatedEntityType?: string;
  data?: string; // JSON string
  createdAt: string;
}
```

## 🎯 Notification Types

- `1` - Family Invitation
- `4` - Task Assigned
- `5` - Task Completed
- `8` - Reward Earned
- ... (see full guide for all types)

## ✅ Next Steps

1. Read the full guide: `NOTIFICATION_IMPLEMENTATION_GUIDE.md`
2. Implement SignalR connection
3. Create notification UI components
4. Test with real notifications

---

For detailed implementation, see `NOTIFICATION_IMPLEMENTATION_GUIDE.md`

