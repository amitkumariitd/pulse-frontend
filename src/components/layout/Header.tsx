/**
 * Header Component
 * 
 * Top navigation bar with branding and user actions
 */

import { AppBar, Toolbar, Typography, IconButton, Box } from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

export function Header() {
  return (
    <AppBar 
      position="fixed" 
      className="shadow-4"
      sx={{ 
        zIndex: (theme) => theme.zIndex.drawer + 1,
        bgcolor: 'primary.main'
      }}
    >
      <Toolbar>
        <Typography variant="h6" component="div" className="flex-grow font-bold">
          Pulse Trading Platform
        </Typography>
        
        <Box className="flex items-center gap-2">
          <Typography variant="body2" className="text-white/80">
            Mock Mode
          </Typography>
          <IconButton color="inherit" aria-label="account">
            <AccountCircleIcon />
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

