/**
 * Cashfree Payment Gateway Integration
 * 
 * This file handles the Cashfree checkout integration for the frontend.
 * It loads the Cashfree SDK and provides utility functions for payment processing.
 */

declare global {
  interface Window {
    Cashfree: any;
  }
}

export interface CashfreeCheckoutOptions {
  paymentSessionId: string;
  redirectTarget?: '_self' | '_blank' | '_modal';
  onSuccess?: (data: any) => void;
  onFailure?: (data: any) => void;
}

/**
 * Load Cashfree SDK dynamically
 */
export const loadCashfreeSDK = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if (window.Cashfree) {
      resolve(window.Cashfree);
      return;
    }

    // Create script element
    const script = document.createElement('script');
    script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
    script.async = true;

    script.onload = () => {
      if (window.Cashfree) {
        resolve(window.Cashfree);
      } else {
        reject(new Error('Cashfree SDK failed to load'));
      }
    };

    script.onerror = () => {
      reject(new Error('Failed to load Cashfree SDK'));
    };

    document.head.appendChild(script);
  });
};

/**
 * Initialize Cashfree with environment
 */
export const initializeCashfree = async (mode: 'sandbox' | 'production' = 'sandbox'): Promise<any> => {
  try {
    await loadCashfreeSDK();
    
    const cashfree = window.Cashfree({
      mode: mode,
    });

    return cashfree;
  } catch (error) {
    console.error('Failed to initialize Cashfree:', error);
    throw error;
  }
};

/**
 * Open Cashfree checkout in modal
 */
export const openCashfreeCheckout = async (
  paymentSessionId: string,
  mode: 'sandbox' | 'production' = 'sandbox'
): Promise<void> => {
  try {
    const cashfree = await initializeCashfree(mode);

    const checkoutOptions = {
      paymentSessionId: paymentSessionId,
      redirectTarget: '_modal',
    };

    // Open checkout and handle the promise
    const result = await cashfree.checkout(checkoutOptions);

    if (result.error) {
      console.error('Payment failed:', result.error);
      throw new Error(result.error.message || 'Payment failed');
    }

    if (result.paymentDetails) {
      console.log('Payment successful:', result.paymentDetails);
      return result.paymentDetails;
    }
  } catch (error) {
    console.error('Cashfree checkout error:', error);
    throw error;
  }
};

/**
 * Open Cashfree checkout with redirect
 */
export const openCashfreeCheckoutRedirect = async (
  paymentSessionId: string,
  mode: 'sandbox' | 'production' = 'sandbox'
): Promise<void> => {
  try {
    const cashfree = await initializeCashfree(mode);

    const checkoutOptions = {
      paymentSessionId: paymentSessionId,
      redirectTarget: '_self',
    };

    cashfree.checkout(checkoutOptions);
  } catch (error) {
    console.error('Cashfree checkout error:', error);
    throw error;
  }
};

/**
 * Get Cashfree environment from config
 */
export const getCashfreeEnvironment = (): 'sandbox' | 'production' => {
  const env = process.env.NEXT_PUBLIC_CASHFREE_ENVIRONMENT || 'sandbox';
  return env as 'sandbox' | 'production';
};

/**
 * Format amount for display (INR)
 */
export const formatINR = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Convert paise to rupees
 */
export const paiseToRupees = (paise: number): number => {
  return paise / 100;
};

/**
 * Convert rupees to paise
 */
export const rupeesToPaise = (rupees: number): number => {
  return rupees * 100;
};

