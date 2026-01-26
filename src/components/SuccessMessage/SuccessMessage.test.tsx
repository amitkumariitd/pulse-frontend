import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { SuccessMessage } from './SuccessMessage';

describe('SuccessMessage', () => {
  const mockResponse = {
    order_id: 'ord_123456789',
    order_unique_key: 'test-order-123',
  };

  const mockTracingHeaders = {
    request_id: 'r1735228800f6e5d4c3b2a1',
    trace_id: 't1735228800a1b2c3d4e5f6',
  };

  it('should render success message', () => {
    render(<SuccessMessage response={mockResponse} />);
    
    expect(screen.getByText(/Order Placed Successfully!/i)).toBeInTheDocument();
    expect(screen.getByText(/has been accepted/i)).toBeInTheDocument();
  });

  it('should display order ID', () => {
    render(<SuccessMessage response={mockResponse} />);
    
    expect(screen.getByText(/ord_123456789/)).toBeInTheDocument();
  });

  it('should display order unique key', () => {
    render(<SuccessMessage response={mockResponse} />);
    
    expect(screen.getByText(/test-order-123/)).toBeInTheDocument();
  });

  it('should display tracing headers when provided', () => {
    render(<SuccessMessage response={mockResponse} tracingHeaders={mockTracingHeaders} />);
    
    expect(screen.getByText(/r1735228800f6e5d4c3b2a1/)).toBeInTheDocument();
    expect(screen.getByText(/t1735228800a1b2c3d4e5f6/)).toBeInTheDocument();
  });

  it('should not display tracing section when headers not provided', () => {
    render(<SuccessMessage response={mockResponse} />);
    
    expect(screen.queryByText(/Request ID:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Trace ID:/)).not.toBeInTheDocument();
  });

  it('should show "Place Another Order" button when callback provided', () => {
    const onPlaceAnother = vi.fn();
    render(<SuccessMessage response={mockResponse} onPlaceAnother={onPlaceAnother} />);
    
    expect(screen.getByRole('button', { name: /place another order/i })).toBeInTheDocument();
  });

  it('should not show "Place Another Order" button when callback not provided', () => {
    render(<SuccessMessage response={mockResponse} />);
    
    expect(screen.queryByRole('button', { name: /place another order/i })).not.toBeInTheDocument();
  });

  it('should call onPlaceAnother when button clicked', async () => {
    const user = userEvent.setup();
    const onPlaceAnother = vi.fn();
    
    render(<SuccessMessage response={mockResponse} onPlaceAnother={onPlaceAnother} />);
    
    const button = screen.getByRole('button', { name: /place another order/i });
    await user.click(button);
    
    expect(onPlaceAnother).toHaveBeenCalledOnce();
  });
});

