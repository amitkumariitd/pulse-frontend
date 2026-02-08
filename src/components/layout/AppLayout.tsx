/**
 * AppLayout Component
 * 
 * Main layout wrapper with header, sidebar, and content area
 */

import { Box, Toolbar } from '@mui/material';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <Box className="flex min-h-screen">
      <Header />
      <Sidebar />
      
      {/* Main content area */}
      <Box
        component="main"
        className="flex-grow bg-gray-50"
        sx={{ 
          marginLeft: '240px', // Match sidebar width
          minHeight: '100vh',
        }}
      >
        {/* Spacer for fixed AppBar */}
        <Toolbar />
        
        {/* Page content */}
        <Box className="p-6">
          {children}
        </Box>
      </Box>
    </Box>
  );
}

