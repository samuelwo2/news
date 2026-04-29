import io from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:2000';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect(token) {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket']
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  on(event, callback) {
    if (!this.socket) return;
    
    if (this.listeners.has(event)) {
      this.socket.off(event);
    }
    
    this.socket.on(event, callback);
    this.listeners.set(event, callback);
  }

  off(event) {
    if (!this.socket || !this.listeners.has(event)) return;
    
    this.socket.off(event);
    this.listeners.delete(event);
  }

  emit(event, data) {
    if (!this.socket?.connected) {
      console.warn('Socket not connected');
      return;
    }
    
    this.socket.emit(event, data);
  }

  joinRoom(roomId) {
    this.emit('join', { roomId });
  }

  leaveRoom(roomId) {
    this.emit('leave', { roomId });
  }

  sendMessage(roomId, message, receiverId) {
    this.emit('send_message', { roomId, message, receiverId });
  }
}

export default new SocketService();