const WS_URL = import.meta.env.VITE_WEBSOCKET_URL || 'ws://127.0.0.1:8000/ws/alerts'

class WebSocketClient {
    constructor() {
        this.socket = null
        this.reconnectTimer = null
    }

    connect(onMessage, onOpen, onClose, onError) {
        this.disconnect()

        this.socket = new WebSocket(WS_URL)

        this.socket.onopen = () => {
            onOpen?.()
        }

        this.socket.onmessage = (event) => {
            try {
                const payload = JSON.parse(event.data)
                onMessage?.(payload)
            } catch (error) {
                console.error('WebSocket parse error', error)
            }
        }

        this.socket.onclose = () => {
            onClose?.()
            this.reconnectTimer = window.setTimeout(() => this.connect(onMessage, onOpen, onClose, onError), 3000)
        }

        this.socket.onerror = (error) => {
            onError?.(error)
        }
    }

    disconnect() {
        if (this.reconnectTimer) {
            window.clearTimeout(this.reconnectTimer)
            this.reconnectTimer = null
        }

        if (this.socket) {
            this.socket.onopen = null
            this.socket.onmessage = null
            this.socket.onclose = null
            this.socket.onerror = null
            this.socket.close()
            this.socket = null
        }
    }
}

export default new WebSocketClient()
