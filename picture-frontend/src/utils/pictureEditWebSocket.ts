export default class PictureEditWebSocket {
  private pictureId: string | number
  private socket: WebSocket | null
  private eventHandlers: Record<string, Array<(data?: any) => void>>
  private connectPromise: Promise<void> | null

  constructor(pictureId: string | number) {
    this.pictureId = pictureId
    this.socket = null
    this.eventHandlers = {}
    this.connectPromise = null
  }

  /**
   * 初始化 WebSocket 连接（走 Vite 同源代理，携带登录 Cookie）
   */
  connect(): Promise<void> {
    if (this.connectPromise) {
      return this.connectPromise
    }

    this.connectPromise = new Promise((resolve, reject) => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      const url = `${protocol}//${window.location.host}/api/ws/picture/edit?pictureId=${this.pictureId}`
      this.socket = new WebSocket(url)
      this.socket.binaryType = 'blob'

      this.socket.onopen = () => {
        console.log('WebSocket 连接已建立')
        this.triggerEvent('open')
        resolve()
      }

      this.socket.onmessage = (event) => {
        const message = JSON.parse(event.data)
        console.log('收到消息:', message)
        const type = message.type
        this.triggerEvent(type, message)
      }

      this.socket.onclose = (event) => {
        console.log('WebSocket 连接已关闭:', event)
        this.connectPromise = null
        this.triggerEvent('close', event)
      }

      this.socket.onerror = (error) => {
        console.error('WebSocket 发生错误:', error)
        this.connectPromise = null
        this.triggerEvent('error', error)
        reject(new Error('WebSocket 连接失败'))
      }
    })

    return this.connectPromise
  }

  /**
   * 等待连接就绪
   */
  waitForOpen(): Promise<void> {
    if (this.socket?.readyState === WebSocket.OPEN) {
      return Promise.resolve()
    }
    if (this.connectPromise) {
      return this.connectPromise
    }
    return this.connect()
  }

  disconnect() {
    if (this.socket) {
      this.socket.close()
      this.socket = null
      this.connectPromise = null
      console.log('WebSocket 连接已手动关闭')
    }
  }

  sendMessage(message: object) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message))
      console.log('消息已发送:', message)
    } else {
      console.error('WebSocket 未连接，无法发送消息:', message)
    }
  }

  async sendMessageWhenReady(message: object) {
    await this.waitForOpen()
    this.sendMessage(message)
  }

  on(type: string, handler: (data?: any) => void) {
    if (!this.eventHandlers[type]) {
      this.eventHandlers[type] = []
    }
    this.eventHandlers[type].push(handler)
  }

  triggerEvent(type: string, data?: any) {
    const handlers = this.eventHandlers[type]
    if (handlers) {
      handlers.forEach((handler) => handler(data))
    }
  }
}
