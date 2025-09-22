import React from 'react'
import {
  Drawer,
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  IconButton,
  Divider,
  Paper,
} from '@mui/material'
import {
  Close as CloseIcon,
  Warning as WarningIcon,
  Videocam as CameraIcon,
  AccessTime as TimeIcon,
} from '@mui/icons-material'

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

interface AlertsPanelProps {
  open: boolean
  onClose: () => void
  alerts: Alert[]
}

const AlertsPanel: React.FC<AlertsPanelProps> = ({ open, onClose, alerts }) => {
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return `${diffDays}d ago`
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'success'
    if (confidence >= 0.6) return 'warning'
    return 'error'
  }

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          width: 400,
          maxWidth: '90vw',
        },
      }}
    >
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Face Detection Alerts
          </Typography>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {alerts.length} recent alerts
        </Typography>

        <Divider sx={{ mb: 2 }} />

        {alerts.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              py: 4,
            }}
          >
            <WarningIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="body1" color="text.secondary">
              No alerts yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Face detections will appear here
            </Typography>
          </Box>
        ) : (
          <List>
            {alerts.map((alert, index) => (
              <React.Fragment key={alert.id}>
                <ListItem
                  sx={{
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    py: 2,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        <CameraIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={alert.camera.name}
                      secondary={alert.camera.location}
                      sx={{ flexGrow: 1 }}
                    />
                    <Chip
                      label={`${Math.round(alert.confidence * 100)}%`}
                      color={getConfidenceColor(alert.confidence)}
                      size="small"
                    />
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <TimeIcon sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {formatTime(alert.createdAt)}
                    </Typography>
                  </Box>

                  <Paper
                    variant="outlined"
                    sx={{
                      p: 1,
                      backgroundColor: 'grey.50',
                      mb: 1,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Detection Box: ({Math.round(alert.boundingBox.x)}, {Math.round(alert.boundingBox.y)}) 
                      {Math.round(alert.boundingBox.width)}×{Math.round(alert.boundingBox.height)}
                    </Typography>
                  </Paper>

                  {alert.frameUrl && (
                    <Box
                      component="img"
                      src={alert.frameUrl}
                      alt="Detection frame"
                      sx={{
                        width: '100%',
                        height: 120,
                        objectFit: 'cover',
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    />
                  )}
                </ListItem>
                {index < alerts.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        )}
      </Box>
    </Drawer>
  )
}

export default AlertsPanel
