import React, { useState, useEffect } from 'react'
import {
  Container,
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Snackbar,
  Chip,
} from '@mui/material'
import {
  Add as AddIcon,
  Logout as LogoutIcon,
  Videocam as CameraIcon,
} from '@mui/icons-material'
import { useAuth } from '../contexts/AuthContext'
import { useWebSocket } from '../contexts/WebSocketContext'
import { cameraAPI } from '../services/api'
import CameraTile from '../components/CameraTile'
import AlertsPanel from '../components/AlertsPanel'

interface Camera {
  id: string
  name: string
  rtspUrl: string
  location?: string
  isEnabled: boolean
  isStreaming: boolean
  createdAt: string
  updatedAt: string
}

const DashboardPage: React.FC = () => {
  const [cameras, setCameras] = useState<Camera[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openDialog, setOpenDialog] = useState(false)
  const [editingCamera, setEditingCamera] = useState<Camera | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    rtspUrl: '',
    location: '',
  })
  const [snackbar, setSnackbar] = useState({ open: false, message: '' })
  const [showAlerts, setShowAlerts] = useState(false)

  const { user, logout } = useAuth()
  const { alerts, isConnected } = useWebSocket()

  useEffect(() => {
    fetchCameras()
  }, [])

  const fetchCameras = async () => {
    try {
      const response = await cameraAPI.getAll()
      setCameras(response.data)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch cameras')
    } finally {
      setLoading(false)
    }
  }

  const handleAddCamera = () => {
    setEditingCamera(null)
    setFormData({ name: '', rtspUrl: '', location: '' })
    setOpenDialog(true)
  }

  const handleEditCamera = (camera: Camera) => {
    setEditingCamera(camera)
    setFormData({
      name: camera.name,
      rtspUrl: camera.rtspUrl,
      location: camera.location || '',
    })
    setOpenDialog(true)
  }

  const handleSaveCamera = async () => {
    try {
      if (editingCamera) {
        await cameraAPI.update(editingCamera.id, formData)
        setSnackbar({ open: true, message: 'Camera updated successfully' })
      } else {
        await cameraAPI.create(formData)
        setSnackbar({ open: true, message: 'Camera added successfully' })
      }
      setOpenDialog(false)
      fetchCameras()
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save camera')
    }
  }

  const handleDeleteCamera = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this camera?')) {
      try {
        await cameraAPI.delete(id)
        setSnackbar({ open: true, message: 'Camera deleted successfully' })
        fetchCameras()
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to delete camera')
      }
    }
  }

  const handleStartCamera = async (id: string) => {
    try {
      await cameraAPI.start(id)
      setSnackbar({ open: true, message: 'Camera started successfully' })
      fetchCameras()
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to start camera')
    }
  }

  const handleStopCamera = async (id: string) => {
    try {
      await cameraAPI.stop(id)
      setSnackbar({ open: true, message: 'Camera stopped successfully' })
      fetchCameras()
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to stop camera')
    }
  }

  const handleLogout = () => {
    logout()
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <CameraIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Face Detection Dashboard
          </Typography>
          <Chip
            label={isConnected ? 'Connected' : 'Disconnected'}
            color={isConnected ? 'success' : 'error'}
            size="small"
            sx={{ mr: 2 }}
          />
          <Button
            color="inherit"
            onClick={() => setShowAlerts(!showAlerts)}
            sx={{ mr: 1 }}
          >
            Alerts ({alerts.length})
          </Button>
          <IconButton color="inherit" onClick={handleLogout}>
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Welcome, {user?.username}
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddCamera}
          >
            Add Camera
          </Button>
        </Box>

        <Grid container spacing={3}>
          {cameras.map((camera) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={camera.id}>
              <CameraTile
                camera={camera}
                onEdit={handleEditCamera}
                onDelete={handleDeleteCamera}
                onStart={handleStartCamera}
                onStop={handleStopCamera}
              />
            </Grid>
          ))}
        </Grid>

        {cameras.length === 0 && !loading && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              mt: 8,
            }}
          >
            <CameraIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No cameras configured
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Add your first camera to get started
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAddCamera}
            >
              Add Camera
            </Button>
          </Box>
        )}
      </Container>

      {/* Add/Edit Camera Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingCamera ? 'Edit Camera' : 'Add New Camera'}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Camera Name"
            fullWidth
            variant="outlined"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="RTSP URL"
            fullWidth
            variant="outlined"
            value={formData.rtspUrl}
            onChange={(e) => setFormData({ ...formData, rtspUrl: e.target.value })}
            placeholder="rtsp://username:password@ip:port/path"
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Location (Optional)"
            fullWidth
            variant="outlined"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveCamera} variant="contained">
            {editingCamera ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Alerts Panel */}
      <AlertsPanel
        open={showAlerts}
        onClose={() => setShowAlerts(false)}
        alerts={alerts}
      />

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
      />
    </Box>
  )
}

export default DashboardPage
