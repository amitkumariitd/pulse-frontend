import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Paper,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from '@mui/material';
import { OrderSide } from '../../types/enums';
import type { CreateOrderRequest } from '../../types/api';
import { validateOrderRequest, type ValidationError } from '../../utils/validation';

export interface OrderFormProps {
  onSubmit: (order: CreateOrderRequest) => void;
  isLoading?: boolean;
  onReset?: () => void;
}

interface FormData {
  order_unique_key: string;
  instrument: string;
  side: OrderSide;
  total_quantity: string;
  num_splits: string;
  duration_minutes: string;
  randomize: boolean;
}

/**
 * Generate a unique order key
 * Format: ouk_{timestamp}_{random}
 */
function generateOrderUniqueKey(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9);
  return `ouk_${timestamp}_${random}`;
}

export function OrderForm({ onSubmit, isLoading = false, onReset }: OrderFormProps) {
  const [formData, setFormData] = useState<FormData>({
    order_unique_key: generateOrderUniqueKey(),
    instrument: '',
    side: OrderSide.BUY,
    total_quantity: '',
    num_splits: '',
    duration_minutes: '',
    randomize: true,
  });

  // Reset form function
  const resetForm = () => {
    setFormData({
      order_unique_key: generateOrderUniqueKey(),
      instrument: '',
      side: OrderSide.BUY,
      total_quantity: '',
      num_splits: '',
      duration_minutes: '',
      randomize: true,
    });
    setErrors({});
    onReset?.();
  };

  // Expose reset function via useEffect
  useEffect(() => {
    // This allows parent to trigger reset if needed
  }, []);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: keyof FormData) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = event.target.type === 'checkbox' 
      ? event.target.checked 
      : event.target.value;
    
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    // Convert form data to request format
    const request: Partial<CreateOrderRequest> = {
      order_unique_key: formData.order_unique_key,
      instrument: formData.instrument,
      side: formData.side,
      total_quantity: parseInt(formData.total_quantity, 10),
      split_config: {
        num_splits: parseInt(formData.num_splits, 10),
        duration_minutes: parseInt(formData.duration_minutes, 10),
        randomize: formData.randomize,
      },
    };

    // Validate
    const validation = validateOrderRequest(request);
    
    if (!validation.isValid) {
      const errorMap: Record<string, string> = {};
      validation.errors.forEach((error: ValidationError) => {
        errorMap[error.field] = error.message;
      });
      setErrors(errorMap);
      return;
    }

    // Submit
    onSubmit(request as CreateOrderRequest);
  };

  return (
    <Paper elevation={3} sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h5" gutterBottom>
        Place Split Order
      </Typography>
      
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <TextField
          fullWidth
          label="Order Unique Key"
          value={formData.order_unique_key}
          helperText="Auto-generated unique identifier for this order"
          margin="normal"
          disabled
          InputProps={{
            readOnly: true,
          }}
          sx={{
            '& .MuiInputBase-input.Mui-disabled': {
              WebkitTextFillColor: 'rgba(0, 0, 0, 0.6)',
            },
          }}
        />

        <TextField
          fullWidth
          label="Instrument"
          value={formData.instrument}
          onChange={handleChange('instrument')}
          error={!!errors.instrument}
          helperText={errors.instrument || 'Format: EXCHANGE:SYMBOL (e.g., NSE:RELIANCE)'}
          margin="normal"
          required
          disabled={isLoading}
          placeholder="NSE:RELIANCE"
        />

        <FormControl component="fieldset" margin="normal" error={!!errors.side}>
          <FormLabel component="legend">Side *</FormLabel>
          <RadioGroup
            row
            value={formData.side}
            onChange={handleChange('side')}
          >
            <FormControlLabel 
              value={OrderSide.BUY} 
              control={<Radio />} 
              label="Buy" 
              disabled={isLoading}
            />
            <FormControlLabel 
              value={OrderSide.SELL} 
              control={<Radio />} 
              label="Sell" 
              disabled={isLoading}
            />
          </RadioGroup>
          {errors.side && <FormHelperText>{errors.side}</FormHelperText>}
        </FormControl>

        <TextField
          fullWidth
          type="number"
          label="Total Quantity"
          value={formData.total_quantity}
          onChange={handleChange('total_quantity')}
          error={!!errors.total_quantity}
          helperText={errors.total_quantity || 'Total number of shares'}
          margin="normal"
          required
          disabled={isLoading}
          inputProps={{ min: 1 }}
        />

        <TextField
          fullWidth
          type="number"
          label="Number of Splits"
          value={formData.num_splits}
          onChange={handleChange('num_splits')}
          error={!!errors.num_splits}
          helperText={errors.num_splits || 'Number of child orders (2-100)'}
          margin="normal"
          required
          disabled={isLoading}
          inputProps={{ min: 2, max: 100 }}
        />

        <TextField
          fullWidth
          type="number"
          label="Duration (minutes)"
          value={formData.duration_minutes}
          onChange={handleChange('duration_minutes')}
          error={!!errors.duration_minutes}
          helperText={errors.duration_minutes || 'Total duration in minutes (1-1440)'}
          margin="normal"
          required
          disabled={isLoading}
          inputProps={{ min: 1, max: 1440 }}
        />

        <FormControlLabel
          control={
            <Checkbox
              checked={formData.randomize}
              onChange={handleChange('randomize')}
              disabled={isLoading}
            />
          }
          label="Randomize execution"
        />

        <Box sx={{ mt: 3 }}>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            disabled={isLoading}
          >
            {isLoading ? 'Placing Order...' : 'Place Order'}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}

