import { WebSocketServer, WebSocket } from 'ws';

export interface AlertData {
  id: string;
  cameraId: string;
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  frameUrl?: string;
  createdAt: string;
  camera: {
    id: string;
    name: string;
    location?: string;
  };
}

export class WebSocketManager {
  private wss: WebSocketServer;
  private clients: Map<string, WebSocket> = new Map();

  constructor(wss: WebSocketServer) {
    this.wss = wss;
    this.setupWebSocketServer();
  }

  private setupWebSocketServer() {
    this.wss.on('connection', (ws: WebSocket, req) => {
      const clientId = this.generateClientId();
      this.clients.set(clientId, ws);

      console.log(`📡 WebSocket client connected: ${clientId}`);

      // Send welcome message
      ws.send(JSON.stringify({
        type: 'connected',
        clientId,
        timestamp: new Date().toISOString(),
      }));

      // Handle client messages
      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message.toString());
          this.handleClientMessage(clientId, data);
        } catch (error) {
          console.error('Invalid WebSocket message:', error);
          ws.send(JSON.stringify({
            type: 'error',
            message: 'Invalid message format',
          }));
        }
      });

      // Handle client disconnect
      ws.on('close', () => {
        console.log(`📡 WebSocket client disconnected: ${clientId}`);
        this.clients.delete(clientId);
      });

      // Handle errors
      ws.on('error', (error) => {
        console.error(`WebSocket error for client ${clientId}:`, error);
        this.clients.delete(clientId);
      });
    });
  }

  private generateClientId(): string {
    return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private handleClientMessage(clientId: string, data: any) {
    switch (data.type) {
      case 'ping':
        this.sendToClient(clientId, {
          type: 'pong',
          timestamp: new Date().toISOString(),
        });
        break;
      
      case 'subscribe':
        // Could implement room-based subscriptions here
        this.sendToClient(clientId, {
          type: 'subscribed',
          channel: data.channel,
          timestamp: new Date().toISOString(),
        });
        break;
      
      default:
        console.log(`Unknown message type from ${clientId}:`, data.type);
    }
  }

  private sendToClient(clientId: string, message: any) {
    const client = this.clients.get(clientId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(message));
    }
  }

  public broadcastAlert(alert: AlertData) {
    const message = {
      type: 'alert',
      data: alert,
      timestamp: new Date().toISOString(),
    };

    this.broadcast(message);
  }

  public broadcastCameraStatus(cameraId: string, status: 'started' | 'stopped' | 'error') {
    const message = {
      type: 'camera_status',
      data: {
        cameraId,
        status,
        timestamp: new Date().toISOString(),
      },
    };

    this.broadcast(message);
  }

  public broadcast(message: any) {
    const messageStr = JSON.stringify(message);
    
    this.clients.forEach((client, clientId) => {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(messageStr);
        } catch (error) {
          console.error(`Failed to send message to client ${clientId}:`, error);
          this.clients.delete(clientId);
        }
      } else {
        this.clients.delete(clientId);
      }
    });
  }

  public getConnectedClientsCount(): number {
    return this.clients.size;
  }

  public getConnectedClients(): string[] {
    return Array.from(this.clients.keys());
  }
}
