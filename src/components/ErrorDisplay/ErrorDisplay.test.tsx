import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../../test/utils';
import userEvent from '@testing-library/user-event';
import { ErrorDisplay } from './ErrorDisplay';
import { ErrorCode } from '../../types/enums';

describe('ErrorDisplay', () => {
  const mockError = {
    error: {
      code: ErrorCode.INVALID_REQUEST,
      message: 'Invalid request',
      details: {},
    },
  };

  const mockTracingHeaders = {
    request_id: 'r1735228800f6e5d4c3b2a1',
    trace_id: 't1735228800a1b2c3d4e5f6',
  };

  it('should render error message', () => {
    render(<ErrorDisplay error={mockError} />);
    
    expect(screen.getByText(/check your input/i)).toBeInTheDocument();
  });

  it('should display error code', () => {
    render(<ErrorDisplay error={mockError} tracingHeaders={mockTracingHeaders} />);
    
    expect(screen.getByText(/INVALID_REQUEST/)).toBeInTheDocument();
  });

  it('should display tracing headers when provided', () => {
    render(<ErrorDisplay error={mockError} tracingHeaders={mockTracingHeaders} />);
    
    expect(screen.getByText(/r1735228800f6e5d4c3b2a1/)).toBeInTheDocument();
    expect(screen.getByText(/t1735228800a1b2c3d4e5f6/)).toBeInTheDocument();
  });

  it('should not display tracing section when headers not provided', () => {
    render(<ErrorDisplay error={mockError} />);
    
    expect(screen.queryByText(/Request ID:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Trace ID:/)).not.toBeInTheDocument();
  });

  it('should call onClose when close button clicked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    
    render(<ErrorDisplay error={mockError} onClose={onClose} />);
    
    const closeButton = screen.getByRole('button', { name: /close/i });
    await user.click(closeButton);
    
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('should copy tracing info to clipboard', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn();

    // Mock clipboard API
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText,
      },
      writable: true,
    });

    render(<ErrorDisplay error={mockError} tracingHeaders={mockTracingHeaders} />);

    const copyButton = screen.getByRole('button', { name: /copy tracing info/i });
    await user.click(copyButton);

    expect(writeText).toHaveBeenCalledWith(
      expect.stringContaining('INVALID_REQUEST')
    );
    expect(writeText).toHaveBeenCalledWith(
      expect.stringContaining('r1735228800f6e5d4c3b2a1')
    );
    expect(writeText).toHaveBeenCalledWith(
      expect.stringContaining('t1735228800a1b2c3d4e5f6')
    );
  });

  it('should display user-friendly message for different error codes', () => {
    const errors = [
      { code: ErrorCode.INVALID_INSTRUMENT, text: /EXCHANGE:SYMBOL/ },
      { code: ErrorCode.MARKET_CLOSED, text: /Market is currently closed/ },
      { code: ErrorCode.INSUFFICIENT_FUNDS, text: /Insufficient funds/ },
    ];

    errors.forEach(({ code, text }) => {
      const { unmount } = render(
        <ErrorDisplay 
          error={{ error: { code, message: 'Test', details: {} } }} 
        />
      );
      
      expect(screen.getByText(text)).toBeInTheDocument();
      unmount();
    });
  });
});

