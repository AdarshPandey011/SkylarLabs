import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { useAuth } from './AuthContext'

interface Alert {
  id: string
  cameraId: string
  confidence: number
  boundingBox: {
    x: number
    y: number
    width: number
    height: number
  }
  frameUrl?: string
  createdAt: string
  camera: {
    id: string
    name: string
    location?: string
  }
}

interface WebSocketContextType {
  alerts: Alert[]
  isConnected: boolean
  connectionStatus: string
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined)

export const useWebSocket = () => {
  const context = useContext(WebSocketContext)
  if (context === undefined) {
    throw new Error('useWebSocket must be used within a WebSocketProvider')
  }
  return context
}

interface WebSocketProviderProps {
  children: ReactNode
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({ children }) => {
  const [ws, setWs] = useState<WebSocket | null>(null)
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState('Disconnected')
  const { token } = useAuth()

  useEffect(() => {
    if (!token) {
      if (ws) {
        ws.close()
        setWs(null)
        setIsConnected(false)
        setConnectionStatus('Disconnected')
      }
      return
    }

    const connectWebSocket = () => {
      try {
        const wsUrl = `ws://localhost:8000`
        const newWs = new WebSocket(wsUrl)

        newWs.onopen = () => {
          console.log('WebSocket connected')
          setIsConnected(true)
          setConnectionStatus('Connected')
          setWs(newWs)
        }

        newWs.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data)
            
            switch (data.type) {
              case 'alert':
                setAlerts(prev => [data.data, ...prev.slice(0, 99)]) // Keep last 100 alerts
                break
              case 'camera_status':
                console.log('Camera status update:', data.data)
                break
              case 'connected':
                console.log('WebSocket client connected:', data.clientId)
                break
              case 'pong':
                // Handle ping/pong
                break
              default:
                console.log('Unknown WebSocket message:', data)
            }
          } catch (error) {
            console.error('Error parsing WebSocket message:', error)
          }
        }

        newWs.onclose = () => {
          console.log('WebSocket disconnected')
          setIsConnected(false)
          setConnectionStatus('Disconnected')
          setWs(null)
          
          // Attempt to reconnect after 3 seconds
          setTimeout(() => {
            if (token) {
              connectWebSocket()
            }
          }, 3000)
        }

        newWs.onerror = (error) => {
          console.error('WebSocket error:', error)
          setConnectionStatus('Error')
        }

      } catch (error) {
        console.error('Failed to create WebSocket connection:', error)
        setConnectionStatus('Error')
      }
    }

    connectWebSocket()

    return () => {
      if (ws) {
        ws.close()
      }
    }
  }, [token])

  // Send ping every 30 seconds to keep connection alive
  useEffect(() => {
    if (!ws || !isConnected) return

    const interval = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'ping' }))
      }
    }, 30000)

    return () => clearInterval(interval)
  }, [ws, isConnected])

  const value: WebSocketContextType = {
    alerts,
    isConnected,
    connectionStatus,
  }

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  )
}
