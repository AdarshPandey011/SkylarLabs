import React from 'react'
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  IconButton,
  Box,
  Chip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import {
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  MoreVert as MoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Videocam as CameraIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material'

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

interface CameraTileProps {
  camera: Camera
  onEdit: (camera: Camera) => void
  onDelete: (id: string) => void
  onStart: (id: string) => void
  onStop: (id: string) => void
}

const CameraTile: React.FC<CameraTileProps> = ({
  camera,
  onEdit,
  onDelete,
  onStart,
  onStop,
}) => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)
  const open = Boolean(anchorEl)

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleEdit = () => {
    onEdit(camera)
    handleMenuClose()
  }

  const handleDelete = () => {
    onDelete(camera.id)
    handleMenuClose()
  }

  const handleStartStop = () => {
    if (camera.isStreaming) {
      onStop(camera.id)
    } else {
      onStart(camera.id)
    }
  }

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <CameraIcon sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant="h6" component="h2" sx={{ flexGrow: 1 }}>
            {camera.name}
          </Typography>
          <IconButton
            size="small"
            onClick={handleMenuClick}
            aria-label="camera options"
          >
            <MoreIcon />
          </IconButton>
        </Box>

        {camera.location && (
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <LocationIcon sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              {camera.location}
            </Typography>
          </Box>
        )}

        <Box sx={{ mb: 2 }}>
          <Chip
            label={camera.isStreaming ? 'Streaming' : 'Stopped'}
            color={camera.isStreaming ? 'success' : 'default'}
            size="small"
            sx={{ mr: 1 }}
          />
          <Chip
            label={camera.isEnabled ? 'Enabled' : 'Disabled'}
            color={camera.isEnabled ? 'primary' : 'default'}
            size="small"
          />
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {camera.rtspUrl}
        </Typography>

        {/* Placeholder for video stream */}
        <Box
          sx={{
            width: '100%',
            height: 200,
            backgroundColor: 'grey.200',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 1,
            mb: 2,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {camera.isStreaming ? 'Live Stream' : 'Stream Offline'}
          </Typography>
        </Box>
      </CardContent>

      <CardActions>
        <Button
          variant={camera.isStreaming ? 'outlined' : 'contained'}
          color={camera.isStreaming ? 'error' : 'primary'}
          startIcon={camera.isStreaming ? <StopIcon /> : <PlayIcon />}
          onClick={handleStartStop}
          disabled={!camera.isEnabled}
          fullWidth
        >
          {camera.isStreaming ? 'Stop Stream' : 'Start Stream'}
        </Button>
      </CardActions>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleEdit}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleDelete}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>
    </Card>
  )
}

export default CameraTile
