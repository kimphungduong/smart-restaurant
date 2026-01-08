import { Server, Socket } from 'socket.io';

import { Logger } from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/events',
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger('EventsGateway');
  private connectedClients = new Map<string, { socket: Socket; role?: string }>();

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    this.connectedClients.set(client.id, { socket: client });
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.connectedClients.delete(client.id);
  }

  @SubscribeMessage('join-room')
  handleJoinRoom(client: Socket, room: string) {
    client.join(room);
    this.logger.log(`Client ${client.id} joined room: ${room}`);
    client.emit('room-joined', { room });
  }

  // Emit new order notification to waiters
  notifyWaiters(event: string, data: any) {
    this.server.to('waiters').emit(event, data);
    this.logger.log(`Notified waiters: ${event}`);
  }

  // Emit order update to kitchen staff
  notifyKitchen(event: string, data: any) {
    this.server.to('kitchen').emit(event, data);
    this.logger.log(`Notified kitchen: ${event}`);
  }

  // Emit order status update to all relevant parties
  notifyOrderUpdate(event: string, data: any) {
    this.server.emit(event, data);
    this.logger.log(`Broadcast order update: ${event}`);
  }

  // Join client to a specific room (waiter/kitchen)
  joinRoom(clientId: string, room: string) {
    const client = this.connectedClients.get(clientId);
    if (client) {
      client.socket.join(room);
      this.logger.log(`Client ${clientId} joined room: ${room}`);
    }
  }
}
