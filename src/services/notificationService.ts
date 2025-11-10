import * as signalR from '@microsoft/signalr';
import { NotificationDto } from '@/types/notification';

class NotificationService {
  private connection: signalR.HubConnection | null = null;
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  // Initialize SignalR connection
  async connect(token: string): Promise<void> {
    if (this.connection && this.connection.state !== signalR.HubConnectionState.Disconnected) {
      console.log('SignalR already connected');
      return;
    }

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(`${this.baseURL}/hubs/notifications`, {
        accessTokenFactory: () => token,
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
    this.connection.on('ReceiveNotification', (notification: NotificationDto) => {
      this.handleNotification(notification);
    });

    // Connection event handlers
    this.connection.onclose((error) => {
      console.error('SignalR connection closed:', error);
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
    // Emit custom event for React components to listen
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

  // Check if connected
  isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }
}

// Create and export singleton instance
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5062';
export const notificationService = new NotificationService(API_BASE_URL);

