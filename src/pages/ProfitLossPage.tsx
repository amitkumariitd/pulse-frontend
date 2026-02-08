/**
 * Profit & Loss Page
 * 
 * Displays P&L summary and breakdown by order
 */

import { useQuery } from '@tanstack/react-query';
import { 
  Box, 
  CircularProgress, 
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Typography,
  Card,
  CardContent,
  Grid2,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { PageContainer } from '../components/layout/PageContainer';
import { ordersApi } from '../api/services/orders';
import type { PnLEntry } from '../types/api';

export function ProfitLossPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['pnl'],
    queryFn: () => ordersApi.getPnL(),
  });

  const totalPnL = data?.reduce((sum, entry) => sum + entry.total_pnl, 0) || 0;
  const totalRealizedPnL = data?.reduce((sum, entry) => sum + entry.realized_pnl, 0) || 0;
  const totalUnrealizedPnL = data?.reduce((sum, entry) => sum + entry.unrealized_pnl, 0) || 0;

  return (
    <PageContainer
      title="Profit & Loss"
      subtitle="Track your trading performance"
    >
      {isLoading && (
        <Box className="flex justify-center items-center py-12">
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" className="mb-4">
          Failed to load P&L data. Please try again.
        </Alert>
      )}

      {data && (
        <>
          {/* Summary Cards */}
          <Grid2 container spacing={3} className="mb-6">
            <Grid2 size={{ xs: 12, md: 4 }}>
              <Card className="shadow-2">
                <CardContent>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Total P&L
                  </Typography>
                  <Box className="flex items-center gap-2">
                    <Typography variant="h4" className={totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}>
                      ₹{totalPnL.toFixed(2)}
                    </Typography>
                    {totalPnL >= 0 ? (
                      <TrendingUpIcon className="text-green-600" />
                    ) : (
                      <TrendingDownIcon className="text-red-600" />
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 4 }}>
              <Card className="shadow-2">
                <CardContent>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Realized P&L
                  </Typography>
                  <Typography variant="h4" className={totalRealizedPnL >= 0 ? 'text-green-600' : 'text-red-600'}>
                    ₹{totalRealizedPnL.toFixed(2)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 4 }}>
              <Card className="shadow-2">
                <CardContent>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Unrealized P&L
                  </Typography>
                  <Typography variant="h4" className={totalUnrealizedPnL >= 0 ? 'text-green-600' : 'text-red-600'}>
                    ₹{totalUnrealizedPnL.toFixed(2)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid2>
          </Grid2>

          {/* P&L Table */}
          <TableContainer component={Paper} className="shadow-2">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Order ID</TableCell>
                  <TableCell>Instrument</TableCell>
                  <TableCell>Side</TableCell>
                  <TableCell align="right">Quantity</TableCell>
                  <TableCell align="right">Avg Price</TableCell>
                  <TableCell align="right">Current Price</TableCell>
                  <TableCell align="right">Realized P&L</TableCell>
                  <TableCell align="right">Unrealized P&L</TableCell>
                  <TableCell align="right">Total P&L</TableCell>
                  <TableCell align="right">P&L %</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map((entry: PnLEntry) => (
                  <TableRow key={entry.order_id}>
                    <TableCell>{entry.order_id}</TableCell>
                    <TableCell>{entry.instrument}</TableCell>
                    <TableCell>
                      <Chip
                        label={entry.side}
                        color={entry.side === 'BUY' ? 'success' : 'error'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">{entry.quantity}</TableCell>
                    <TableCell align="right">₹{entry.avg_price.toFixed(2)}</TableCell>
                    <TableCell align="right">₹{entry.current_price.toFixed(2)}</TableCell>
                    <TableCell align="right" className={entry.realized_pnl >= 0 ? 'text-green-600' : 'text-red-600'}>
                      ₹{entry.realized_pnl.toFixed(2)}
                    </TableCell>
                    <TableCell align="right" className={entry.unrealized_pnl >= 0 ? 'text-green-600' : 'text-red-600'}>
                      ₹{entry.unrealized_pnl.toFixed(2)}
                    </TableCell>
                    <TableCell align="right" className={entry.total_pnl >= 0 ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                      ₹{entry.total_pnl.toFixed(2)}
                    </TableCell>
                    <TableCell align="right" className={entry.pnl_percentage >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {entry.pnl_percentage.toFixed(2)}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </PageContainer>
  );
}

