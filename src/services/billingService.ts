import { apiClient } from '@/lib/api';
import { 
  Payment, 
  CreatePaymentIntentDto, 
  PurchaseCreditsDto, 
  CreateSubscriptionDto, 
  SubscriptionStatus, 
  PricingPlan,
  ApiResponse 
} from '@/types/api';

export class BillingService {
  /**
   * Create a payment order with Cashfree
   */
  static async createPaymentIntent(paymentData: CreatePaymentIntentDto): Promise<{
    paymentSessionId: string;
    orderId: string;
  }> {
    try {
      const response = await apiClient.post('/billing/payment-intent', paymentData);
      return response;
    } catch (error) {
      console.error('Failed to create payment order:', error);
      throw error;
    }
  }

  /**
   * Verify and confirm a payment
   */
  static async confirmPayment(orderId: string): Promise<Payment> {
    try {
      const response = await apiClient.post<Payment>('/billing/confirm-payment', {
        paymentIntentId: orderId, // Backend expects paymentIntentId but it's orderId
      });
      return response;
    } catch (error) {
      console.error('Failed to confirm payment:', error);
      throw error;
    }
  }

  /**
   * Create a subscription payment order
   */
  static async createSubscription(subscriptionData: CreateSubscriptionDto): Promise<{
    paymentSessionId: string;
    orderId: string;
  }> {
    try {
      const response = await apiClient.post('/billing/subscription', subscriptionData);
      return response;
    } catch (error) {
      console.error('Failed to create subscription:', error);
      throw error;
    }
  }

  /**
   * Purchase credits
   */
  static async purchaseCredits(creditsData: PurchaseCreditsDto): Promise<{
    paymentSessionId: string;
    orderId: string;
  }> {
    try {
      const response = await apiClient.post('/billing/credits', creditsData);
      return response;
    } catch (error) {
      console.error('Failed to purchase credits:', error);
      throw error;
    }
  }

  /**
   * Get payment history
   */
  static async getPaymentHistory(page: number = 1, limit: number = 10): Promise<{
    payments: Payment[];
    total: number;
    totalPages: number;
  }> {
    try {
      const response = await apiClient.getWithMeta<Payment[]>('/billing/payments', {
        params: { page, limit },
      });

      return {
        payments: response.data || [],
        total: response.meta?.total || 0,
        totalPages: response.meta?.totalPages || 1,
      };
    } catch (error) {
      console.error('Failed to get payment history:', error);
      throw error;
    }
  }

  /**
   * Get subscription status
   */
  static async getSubscriptionStatus(): Promise<SubscriptionStatus> {
    try {
      const response = await apiClient.get<SubscriptionStatus>('/billing/subscription/status');
      return response;
    } catch (error) {
      console.error('Failed to get subscription status:', error);
      throw error;
    }
  }

  /**
   * Get pricing plans
   */
  static async getPricingPlans(): Promise<PricingPlan[]> {
    try {
      const response = await apiClient.get<PricingPlan[]>('/billing/plans');
      return response;
    } catch (error) {
      console.error('Failed to get pricing plans:', error);
      throw error;
    }
  }

  /**
   * Cancel subscription
   */
  static async cancelSubscription(): Promise<void> {
    try {
      await apiClient.delete('/billing/subscription');
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
      throw error;
    }
  }

  /**
   * Resume subscription
   */
  static async resumeSubscription(): Promise<SubscriptionStatus> {
    try {
      const response = await apiClient.post<SubscriptionStatus>('/billing/resume-subscription');
      return response;
    } catch (error) {
      console.error('Failed to resume subscription:', error);
      throw error;
    }
  }

  /**
   * Update payment method
   */
  static async updatePaymentMethod(paymentMethodId: string): Promise<{
    success: boolean;
  }> {
    try {
      const response = await apiClient.post('/billing/update-payment-method', {
        paymentMethodId,
      });
      return response;
    } catch (error) {
      console.error('Failed to update payment method:', error);
      throw error;
    }
  }

  /**
   * Get billing portal URL
   */
  static async getBillingPortalUrl(): Promise<{ url: string }> {
    try {
      const response = await apiClient.get('/billing/portal');
      return response;
    } catch (error) {
      console.error('Failed to get billing portal URL:', error);
      throw error;
    }
  }
}

// React Query keys
export const billingQueryKeys = {
  all: ['billing'] as const,
  paymentHistory: (page: number, limit: number) => ['billing', 'payments', page, limit] as const,
  subscriptionStatus: ['billing', 'subscription-status'] as const,
  pricingPlans: ['billing', 'plans'] as const,
};

// Custom hooks
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

export const usePaymentHistory = (page: number = 1, limit: number = 10) => {
  return useQuery({
    queryKey: billingQueryKeys.paymentHistory(page, limit),
    queryFn: () => BillingService.getPaymentHistory(page, limit),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useSubscriptionStatus = () => {
  return useQuery({
    queryKey: billingQueryKeys.subscriptionStatus,
    queryFn: BillingService.getSubscriptionStatus,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const usePricingPlans = () => {
  return useQuery({
    queryKey: billingQueryKeys.pricingPlans,
    queryFn: BillingService.getPricingPlans,
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
};

export const useCreatePaymentIntent = () => {
  return useMutation({
    mutationFn: BillingService.createPaymentIntent,
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to create payment intent';
      toast.error(message);
    },
  });
};

export const useConfirmPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: BillingService.confirmPayment,
    onSuccess: () => {
      // Invalidate payment history and subscription status
      queryClient.invalidateQueries({ queryKey: billingQueryKeys.all });
      // Also invalidate user credits
      queryClient.invalidateQueries({ queryKey: ['user', 'credits'] });
      toast.success('Payment confirmed successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to confirm payment';
      toast.error(message);
    },
  });
};

export const useCreateSubscription = () => {
  return useMutation({
    mutationFn: BillingService.createSubscription,
    onSuccess: (data) => {
      // Return data for Cashfree checkout
      // The component will handle opening Cashfree checkout
      toast.success('Payment order created. Opening checkout...');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to create subscription';
      toast.error(message);
    },
  });
};

export const usePurchaseCredits = () => {
  return useMutation({
    mutationFn: BillingService.purchaseCredits,
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to purchase credits';
      toast.error(message);
    },
  });
};

export const useCancelSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: BillingService.cancelSubscription,
    onSuccess: () => {
      // Invalidate subscription status to refetch
      queryClient.invalidateQueries({ queryKey: billingQueryKeys.subscriptionStatus });
      queryClient.invalidateQueries({ queryKey: ['billing'] });
      toast.success('Subscription cancelled successfully. It will remain active until the end of the current billing period.');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to cancel subscription';
      toast.error(message);
    },
  });
};

export const useResumeSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: BillingService.resumeSubscription,
    onSuccess: (data) => {
      // Update subscription status cache
      queryClient.setQueryData(billingQueryKeys.subscriptionStatus, data);
      toast.success('Subscription resumed successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to resume subscription';
      toast.error(message);
    },
  });
};

export const useUpdatePaymentMethod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: BillingService.updatePaymentMethod,
    onSuccess: () => {
      // Invalidate subscription status
      queryClient.invalidateQueries({ queryKey: billingQueryKeys.subscriptionStatus });
      toast.success('Payment method updated successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update payment method';
      toast.error(message);
    },
  });
};

export const useGetBillingPortal = () => {
  return useMutation({
    mutationFn: BillingService.getBillingPortalUrl,
    onSuccess: (data) => {
      // Redirect to billing portal
      window.location.href = data.url;
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to access billing portal';
      toast.error(message);
    },
  });
};

// Update subscription hook (for upgrading/downgrading plans)
export const useUpdateSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ subscriptionId, planId }: { subscriptionId: string; planId: string }) => {
      // For now, create a new subscription (backend should handle upgrade/downgrade)
      return BillingService.createSubscription({ planId });
    },
    onSuccess: () => {
      // Invalidate subscription status
      queryClient.invalidateQueries({ queryKey: billingQueryKeys.subscriptionStatus });
      toast.success('Subscription updated successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update subscription';
      toast.error(message);
    },
  });
};
