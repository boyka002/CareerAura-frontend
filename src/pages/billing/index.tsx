import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import {
  CreditCardIcon,
  ClockIcon,
  CheckCircleIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  SparklesIcon,
  RocketLaunchIcon,
  ArrowDownTrayIcon,
  XCircleIcon,
  CheckIcon
} from '@heroicons/react/24/outline';
import {
  useSubscriptionStatus,
  usePaymentHistory,
  usePricingPlans,
  useCreatePaymentIntent,
  useCancelSubscription
} from '@/services';
import { openCashfreeCheckout, getCashfreeEnvironment, formatINR } from '@/lib/cashfree';
import { BillingService } from '@/services/billingService';
import { toast } from 'react-hot-toast';

type BillingTab = 'overview' | 'plans' | 'history';

const BillingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<BillingTab>('overview');
  const [selectedDuration, setSelectedDuration] = useState<'monthly' | 'yearly'>('monthly');
  const [isProcessing, setIsProcessing] = useState(false);
  const queryClient = useQueryClient();

  // API hooks
  const { data: subscription, isLoading: isLoadingSubscription } = useSubscriptionStatus();
  const { data: paymentHistory, isLoading: isLoadingHistory } = usePaymentHistory(1, 10);
  const { data: pricingPlans, isLoading: isLoadingPlans } = usePricingPlans();
  const createPaymentIntentMutation = useCreatePaymentIntent();
  const cancelSubscriptionMutation = useCancelSubscription();

  const handlePlanSelect = async (planId: string, duration: 'monthly' | 'yearly') => {
    try {
      setIsProcessing(true);
      toast.loading('Creating payment order...');

      // Create payment order
      const { paymentSessionId, orderId } = await createPaymentIntentMutation.mutateAsync({
        type: 'subscription',
        plan: planId,
        planDuration: duration,
      });

      toast.dismiss();

      // Open Cashfree checkout
      await openCashfreeCheckout(paymentSessionId, getCashfreeEnvironment());

      // Payment completed - verify
      toast.loading('Verifying payment...');
      await BillingService.confirmPayment(orderId);

      toast.dismiss();
      toast.success('Subscription activated successfully!');

      // Refresh data
      queryClient.invalidateQueries({ queryKey: ['billing'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
    } catch (error: any) {
      toast.dismiss();
      console.error('Payment failed:', error);

      if (error?.message?.includes('timeout')) {
        toast.error('Payment is taking longer than expected. Please check your payment history.', {
          duration: 5000,
        });
      } else {
        toast.error('Payment failed. Please try again.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubscriptionCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel your subscription?')) {
      return;
    }

    try {
      await cancelSubscriptionMutation.mutateAsync();
      queryClient.invalidateQueries({ queryKey: ['billing'] });
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
    }
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: CurrencyDollarIcon },
    { id: 'plans', name: 'Plans', icon: DocumentTextIcon },
    { id: 'history', name: 'History', icon: ClockIcon },
  ];

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-secondary-50 via-white to-accent-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 dark:text-white mb-2">Billing & Subscription</h1>
            <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-400">Manage your subscription and payment methods</p>
          </div>

          {/* Tabs */}
          <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 mb-6 sm:mb-8 overflow-hidden">
            <div className="flex border-b border-gray-200 dark:border-gray-600 overflow-x-auto scrollbar-hide">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as BillingTab)}
                    className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap min-w-[100px] ${
                      activeTab === tab.id
                        ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-600 dark:border-primary-400 bg-primary-50/50 dark:bg-primary-900/20'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                    }`}
                  >
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                    <span className="hidden sm:inline">{tab.name}</span>
                    <span className="sm:hidden text-[11px]">{tab.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          <div className="space-y-8">
            {activeTab === 'overview' && (
              <OverviewTab
                subscription={subscription}
                isLoading={isLoadingSubscription}
                onCancel={handleSubscriptionCancel}
                onUpgrade={() => setActiveTab('plans')}
              />
            )}

            {activeTab === 'plans' && (
              <PlansTab
                plans={pricingPlans || []}
                isLoading={isLoadingPlans}
                selectedDuration={selectedDuration}
                onDurationChange={setSelectedDuration}
                onPlanSelect={handlePlanSelect}
                isProcessing={isProcessing}
                currentPlan={subscription?.plan}
              />
            )}

            {activeTab === 'history' && (
              <HistoryTab
                payments={paymentHistory?.payments || []}
                isLoading={isLoadingHistory}
              />
            )}
          </div>
        </div>

        {/* Processing Overlay */}
        {isProcessing && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-sm">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 dark:border-primary-400 mx-auto mb-4"></div>
              <p className="text-center text-gray-700 dark:text-gray-200 font-semibold">Processing payment...</p>
              <p className="text-center text-gray-500 dark:text-gray-400 text-sm mt-2">Please don't close this window</p>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
};

// Overview Tab Component
const OverviewTab: React.FC<{
  subscription: any;
  isLoading: boolean;
  onCancel: () => void;
  onUpgrade: () => void;
}> = ({ subscription, isLoading, onCancel, onUpgrade }) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const hasActiveSubscription = subscription?.status === 'active';
  const planName = subscription?.plan || 'Free';
  const expiryDate = subscription?.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null;

  return (
    <div className="space-y-6">
      {/* Current Plan Card */}
      <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Current Plan</h2>
            <p className="text-gray-600 dark:text-gray-400">Your subscription details and status</p>
          </div>
          {hasActiveSubscription ? (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 dark:bg-green-500/10 text-green-800 dark:text-green-400">
              <CheckCircleIcon className="h-4 w-4 mr-1" />
              Active
            </span>
          ) : (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 dark:bg-gray-700/50 text-gray-800 dark:text-gray-300">
              Free Plan
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-500/10 dark:to-primary-600/10 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <SparklesIcon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
              <p className="text-sm font-medium text-primary-900 dark:text-primary-300">Plan</p>
            </div>
            <p className="text-2xl font-bold text-primary-900 dark:text-primary-200">{planName}</p>
          </div>

          {hasActiveSubscription && expiryDate && (
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-500/10 dark:to-blue-600/10 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-2">
                <ClockIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                <p className="text-sm font-medium text-blue-900 dark:text-blue-300">Renewal Date</p>
              </div>
              <p className="text-lg font-bold text-blue-900 dark:text-blue-200">{expiryDate}</p>
            </div>
          )}

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-500/10 dark:to-purple-600/10 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <CreditCardIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              <p className="text-sm font-medium text-purple-900 dark:text-purple-300">Status</p>
            </div>
            <p className="text-lg font-bold text-purple-900 dark:text-purple-200">
              {hasActiveSubscription ? 'Subscribed' : 'Free Tier'}
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          {!hasActiveSubscription ? (
            <button
              onClick={onUpgrade}
              className="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 transition-all shadow-lg hover:shadow-xl"
            >
              Upgrade to Pro
            </button>
          ) : (
            <>
              <button
                onClick={onUpgrade}
                className="flex-1 bg-primary-600 dark:bg-primary-500 text-white py-3 px-6 rounded-xl font-semibold hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors"
              >
                Change Plan
              </button>
              <button
                onClick={onCancel}
                className="px-6 py-3 border-2 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-xl font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                Cancel Subscription
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Plans Tab Component
const PlansTab: React.FC<{
  plans: any[];
  isLoading: boolean;
  selectedDuration: 'monthly' | 'yearly';
  onDurationChange: (duration: 'monthly' | 'yearly') => void;
  onPlanSelect: (planId: string, duration: 'monthly' | 'yearly') => void;
  isProcessing: boolean;
  currentPlan?: string;
}> = ({ plans, isLoading, selectedDuration, onDurationChange, onPlanSelect, isProcessing, currentPlan }) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Duration Toggle */}
      <div className="flex justify-center">
        <div className="inline-flex bg-gray-100 dark:bg-gray-700/50 rounded-xl p-1">
          <button
            onClick={() => onDurationChange('monthly')}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              selectedDuration === 'monthly'
                ? 'bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => onDurationChange('yearly')}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              selectedDuration === 'yearly'
                ? 'bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            Yearly
            <span className="ml-2 text-xs bg-green-100 dark:bg-green-500/10 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full">
              Save 17%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {plans.map((plan) => {
          const price = selectedDuration === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice;
          const isCurrentPlan = currentPlan === plan.id;
          const isPro = plan.priority;

          return (
            <div
              key={plan.id}
              className={`relative bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl border-2 p-8 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 ${
                isPro ? 'border-primary-500 dark:border-primary-400 shadow-xl scale-105' : 'border-gray-200 dark:border-gray-600'
              }`}
            >
              {/* Popular Badge */}
              {isPro && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="inline-flex items-center px-4 py-1 bg-gradient-to-r from-primary-500 to-secondary-500 text-white text-sm font-bold rounded-full shadow-lg">
                    ⭐ Most Popular
                  </span>
                </div>
              )}

              {/* Plan Icon */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  {isPro ? (
                    <RocketLaunchIcon className="h-8 w-8 text-primary-600 dark:text-primary-400" />
                  ) : (
                    <SparklesIcon className="h-8 w-8 text-gray-600 dark:text-gray-400" />
                  )}
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{plan.name}</h3>
                </div>
                {isCurrentPlan && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-500/10 text-green-800 dark:text-green-400">
                    Current
                  </span>
                )}
              </div>

              <p className="text-gray-600 dark:text-gray-400 mb-6">{plan.description}</p>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline mb-2">
                  <span className="text-4xl font-extrabold text-gray-900 dark:text-white">{formatINR(price)}</span>
                  <span className="text-gray-600 dark:text-gray-400 ml-2">/{selectedDuration === 'monthly' ? 'month' : 'year'}</span>
                </div>
                {selectedDuration === 'yearly' && (
                  <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                    Save {formatINR(plan.monthlyPrice * 12 - plan.yearlyPrice)} per year
                  </p>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature: string, index: number) => (
                  <li key={index} className="flex items-start">
                    <CheckIcon className="h-5 w-5 text-green-500 dark:text-green-400 mr-2 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <button
                onClick={() => onPlanSelect(plan.id, selectedDuration)}
                disabled={isProcessing || isCurrentPlan}
                className={`w-full py-3 px-6 rounded-xl font-semibold transition-all ${
                  isCurrentPlan
                    ? 'bg-gray-100 dark:bg-gray-700/50 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                    : isPro
                    ? 'bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-500 dark:to-primary-600 text-white hover:from-primary-700 hover:to-primary-800 dark:hover:from-primary-600 dark:hover:to-primary-700 shadow-lg hover:shadow-xl'
                    : 'bg-gray-900 dark:bg-gray-700 text-white hover:bg-gray-800 dark:hover:bg-gray-600'
                } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isProcessing
                  ? 'Processing...'
                  : isCurrentPlan
                  ? 'Current Plan'
                  : `Subscribe to ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// History Tab Component
const HistoryTab: React.FC<{
  payments: any[];
  isLoading: boolean;
}> = ({ payments, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!payments || payments.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 p-12 text-center">
        <CreditCardIcon className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No payment history</h3>
        <p className="text-gray-600 dark:text-gray-400">Your payment transactions will appear here</p>
      </div>
    );
  }

  const getStatusColor = (status: string | undefined) => {
    if (!status) {
      return 'bg-gray-100 dark:bg-gray-700/50 text-gray-800 dark:text-gray-300';
    }

    switch (status.toUpperCase()) {
      case 'PAID':
      case 'SUCCEEDED':
        return 'bg-green-100 dark:bg-green-500/10 text-green-800 dark:text-green-400';
      case 'ACTIVE':
      case 'PENDING':
        return 'bg-blue-100 dark:bg-blue-500/10 text-blue-800 dark:text-blue-400';
      case 'FAILED':
        return 'bg-red-100 dark:bg-red-500/10 text-red-800 dark:text-red-400';
      case 'CANCELLED':
      case 'CANCELED':
        return 'bg-gray-100 dark:bg-gray-700/50 text-gray-800 dark:text-gray-300';
      case 'EXPIRED':
        return 'bg-orange-100 dark:bg-orange-500/10 text-orange-800 dark:text-orange-400';
      case 'REFUNDED':
        return 'bg-purple-100 dark:bg-purple-500/10 text-purple-800 dark:text-purple-400';
      default:
        return 'bg-yellow-100 dark:bg-yellow-500/10 text-yellow-800 dark:text-yellow-400';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 overflow-hidden">
      <div className="p-6 border-b border-gray-200 dark:border-gray-600">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Payment History</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1">View all your past transactions</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Description
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800/50 divide-y divide-gray-200 dark:divide-gray-600">
            {payments.map((payment) => {
              // Parse date safely
              const paymentDate = payment.createdAt || payment.paymentTime;
              const dateStr = paymentDate
                ? new Date(paymentDate).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })
                : 'N/A';

              // Format plan name
              const planName = payment.plan
                ? `${payment.plan.charAt(0).toUpperCase() + payment.plan.slice(1)} Plan`
                : 'Credits Purchase';

              // Format amount (already in paise, divide by 100 for rupees)
              const amount = payment.amount ? payment.amount / 100 : 0;

              return (
                <tr key={payment._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                    {dateStr}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-200">
                      {payment.type === 'subscription' ? planName : 'Credits Purchase'}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {payment.planDuration && `${payment.planDuration} billing`}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-gray-200">
                    {formatINR(amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                        payment.status
                      )}`}
                    >
                      {payment.status || 'PENDING'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {payment.status === 'PAID' && (
                      <button className="text-primary-600 dark:text-primary-400 hover:text-primary-900 dark:hover:text-primary-300 font-medium flex items-center gap-1">
                        <ArrowDownTrayIcon className="h-4 w-4" />
                        Invoice
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BillingPage;