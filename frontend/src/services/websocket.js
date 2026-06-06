const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000';

class WebSocketService {
  constructor() {
    this.ws = null;
    this.listeners = {};
    this.connectPromise = null;
    this.reconnectTimer = null;
    this.pingTimer = null;
    this.manualClose = false;
  }

  connect(session = null) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      console.log('✅ WebSocket already connected');
      return Promise.resolve();
    }

    if (this.connectPromise) {
      return this.connectPromise;
    }

    this.manualClose = false;
    const params = new URLSearchParams();
    if (session?.id) {
      params.set('user_id', session.id);
      params.set('role', session.role);
    }
    const query = params.toString() ? `?${params.toString()}` : '';
    const wsUrl = BACKEND_URL.replace(/^https?/, 'ws') + `/ws/alerts${query}`;
    console.log('🔗 Attempting WebSocket connection to:', wsUrl);

    this.connectPromise = new Promise((resolve, reject) => {
      try {
        const socket = new WebSocket(wsUrl);
        this.ws = socket;
        let settled = false;
        let connectionTimeout = null;

        // Set a connection timeout
        connectionTimeout = setTimeout(() => {
          if (!settled) {
            settled = true;
            this.connectPromise = null;
            const timeoutError = new Error('WebSocket connection timeout');
            console.error('❌ Connection timeout');
            reject(timeoutError);
          }
        }, 10000);

        socket.onopen = () => {
          clearTimeout(connectionTimeout);
          if (settled) return;
          settled = true;
          this.connectPromise = null;
          console.log('✅ WebSocket connected successfully');
          this.startHeartbeat();
          this.emit('connected');
          resolve();
        };

        socket.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);
            console.log('📨 WebSocket message received:', message.type);
            this.handleMessage(message);
          } catch (error) {
            console.error('❌ Error parsing WebSocket payload:', error, event.data);
          }
        };

        socket.onerror = (error) => {
          clearTimeout(connectionTimeout);
          console.error('⚠️ WebSocket error:', error);
          this.emit('error', error);
          if (!settled) {
            settled = true;
            this.connectPromise = null;
            reject(error);
          }
        };

        socket.onclose = (event) => {
          clearTimeout(connectionTimeout);
          console.log('❌ WebSocket closed:', event.code, event.reason);
          this.stopHeartbeat();
          this.ws = null;
          this.connectPromise = null;
          this.emit('disconnected');
          if (!this.manualClose && !settled) {
            settled = true;
            reject(new Error('WebSocket closed unexpectedly'));
          }
          // Attempt to reconnect
          if (!this.manualClose) {
            this.scheduleReconnect();
          }
        };
      } catch (err) {
        console.error('❌ Failed to create WebSocket:', err);
        this.connectPromise = null;
        reject(err);
      }
    });

    return this.connectPromise;
  }

  scheduleReconnect() {
    if (this.reconnectTimer) {
      return;
    }

    console.log('⏱️ Scheduling WebSocket reconnect in 3 seconds...');
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      console.log('🔄 Attempting to reconnect WebSocket...');
      this.connect().catch(() => {
        this.scheduleReconnect();
      });
    }, 3000);
  }

  startHeartbeat() {
    this.stopHeartbeat();
    console.log('💓 Starting WebSocket heartbeat (every 20s)');
    this.pingTimer = window.setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        try {
          this.ws.send('ping');
        } catch (err) {
          console.error('❌ Error sending heartbeat:', err);
        }
      }
    }, 20000);
  }

  stopHeartbeat() {
    if (this.pingTimer) {
      window.clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  handleMessage(message) {
    if (message.type === 'pong') {
      console.log('💓 Heartbeat pong received');
      return;
    }

    if (message.type === 'connected') {
      console.log('Connected confirmation from server:', message.message);
      this.emit('connected', message.data);
      if (message.data) {
        this.emit('system_status', message.data);
      }
      return;
    }

    if (message.type === 'system_status') {
      this.emit('system_status', message.data);
      return;
    }

    if (message.type === 'alert') {
      console.log('🚨 Alert received:', message.data?.threat || message.data?.id);
      this.emit('alert', message.data);
      return;
    }

    if (message.type === 'alert_update') {
      console.log('📝 Alert update received:', message.data?.id);
      this.emit('alert_update', message.data);
      return;
    }

    if (message.type === 'frame_analysis') {
      console.log('📹 Frame analysis received');
      this.emit('frame_update', message.data);
      return;
    }

    console.warn('⚠️ Unknown message type:', message.type);
  }

  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = new Set();
    }
    this.listeners[event].add(callback);
    console.log(`📌 Listener added for event: ${event}`);
  }

  off(event, callback) {
    this.listeners[event]?.delete(callback);
    console.log(`📌 Listener removed for event: ${event}`);
  }

  emit(event, payload) {
    const callbacks = this.listeners[event];
    if (callbacks && callbacks.size > 0) {
      callbacks.forEach((listener) => {
        try {
          listener(payload);
        } catch (err) {
          console.error(`Error in listener for ${event}:`, err);
        }
      });
    }
  }

  disconnect() {
    console.log('🛑 Manually closing WebSocket connection');
    this.manualClose = true;
    if (this.reconnectTimer) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.stopHeartbeat();
    if (this.ws && this.ws.readyState !== WebSocket.CLOSED) {
      this.ws.close(1000, 'Client disconnect');
    }
  }

  isConnected() {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

export default new WebSocketService();
