/**
 * TrackedButton Component
 * 
 * A Button component that automatically tracks clicks with tracing context.
 * 
 * Usage:
 * ```tsx
 * <TrackedButton
 *   trackingId="place_order_button"
 *   trackingMetadata={{ form: 'order_form' }}
 *   variant="contained"
 *   onClick={handleSubmit}
 * >
 *   Place Order
 * </TrackedButton>
 * ```
 */

import { Button, ButtonProps } from '@mui/material';
import { useTrackedAction } from '../../hooks/useTrackedAction';

export interface TrackedButtonProps extends Omit<ButtonProps, 'onClick'> {
  /**
   * Unique identifier for tracking this button
   * Should be descriptive and unique across the app
   * Example: "place_order_button", "cancel_order_button"
   */
  trackingId: string;

  /**
   * Additional metadata to include in tracking events
   * Example: { form: 'order_form', page: 'trading' }
   */
  trackingMetadata?: Record<string, any>;

  /**
   * Click handler
   */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;

  /**
   * Component name for tracking context
   * Defaults to the parent component name if not provided
   */
  componentName?: string;
}

/**
 * Button component with automatic click tracking
 */
export function TrackedButton({
  trackingId,
  trackingMetadata = {},
  componentName,
  onClick,
  children,
  ...buttonProps
}: TrackedButtonProps) {
  const { trackClick } = useTrackedAction();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    // Track the click with tracing context
    trackClick(trackingId, {
      component: componentName,
      ...trackingMetadata,
    });

    // Call the original onClick handler
    onClick?.(event);
  };

  return (
    <Button {...buttonProps} onClick={handleClick}>
      {children}
    </Button>
  );
}

