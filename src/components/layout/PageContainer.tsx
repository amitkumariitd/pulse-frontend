/**
 * PageContainer Component
 * 
 * Wrapper for page content with consistent styling
 */

import { Box, Typography, Paper } from '@mui/material';

interface PageContainerProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}

export function PageContainer({ title, subtitle, children, actions }: PageContainerProps) {
  return (
    <Box>
      {/* Page header */}
      <Box className="mb-6 flex items-center justify-between">
        <Box>
          <Typography variant="h4" component="h1" className="font-bold text-gray-900">
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body1" className="text-gray-600 mt-1">
              {subtitle}
            </Typography>
          )}
        </Box>
        
        {actions && (
          <Box className="flex gap-2">
            {actions}
          </Box>
        )}
      </Box>

      {/* Page content */}
      <Paper className="p-6 shadow-2">
        {children}
      </Paper>
    </Box>
  );
}

