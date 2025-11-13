import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { CheckCircleIcon, XCircleIcon, ClockIcon } from '@heroicons/react/24/outline';
import { BillingService } from '@/services/billingService';
import toast from 'react-hot-toast';

const PaymentSuccessPage: React.FC = () => {
  const router = useRouter();
  const { order_id, status } = router.query;
  const [verifying, setVerifying] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState<'success' | 'failed' | 'pending'>('pending');

  useEffect(() => {
    if (order_id) {
      verifyPayment(order_id as string);
    }
  }, [order_id]);

  const verifyPayment = async (orderId: string) => {
    try {
      setVerifying(true);
      
      // Wait a bit for webhook to process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Verify payment with backend
      const payment = await BillingService.confirmPayment(orderId);
      
      if (payment.status === 'PAID') {
        setPaymentStatus('success');
        toast.success('Payment successful!');
      } else if (payment.status === 'FAILED') {
        setPaymentStatus('failed');
        toast.error('Payment failed');
      } else {
        setPaymentStatus('pending');
      }
    } catch (error) {
      console.error('Payment verification failed:', error);
      setPaymentStatus('failed');
      toast.error('Failed to verify payment');
    } finally {
      setVerifying(false);
    }
  };

  const handleContinue = () => {
    router.push('/billing');
  };

  if (verifying) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-6"></div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Verifying Payment</h2>
          <p className="text-gray-600">Please wait while we confirm your payment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        {paymentStatus === 'success' && (
          <>
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircleIcon className="h-12 w-12 text-green-600" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">
              Payment Successful!
            </h2>
            <p className="text-gray-600 text-center mb-8">
              Your payment has been processed successfully. Your subscription is now active.
            </p>
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-green-800">
                <strong>Order ID:</strong> {order_id}
              </p>
            </div>
            <button
              onClick={handleContinue}
              className="w-full bg-primary-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-primary-700 transition-colors"
            >
              Continue to Dashboard
            </button>
          </>
        )}

        {paymentStatus === 'failed' && (
          <>
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
                <XCircleIcon className="h-12 w-12 text-red-600" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">
              Payment Failed
            </h2>
            <p className="text-gray-600 text-center mb-8">
              Unfortunately, your payment could not be processed. Please try again.
            </p>
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-red-800">
                <strong>Order ID:</strong> {order_id}
              </p>
            </div>
            <div className="space-y-3">
              <button
                onClick={() => router.push('/billing')}
                className="w-full bg-primary-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-primary-700 transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={() => router.push('/support')}
                className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
              >
                Contact Support
              </button>
            </div>
          </>
        )}

        {paymentStatus === 'pending' && (
          <>
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center">
                <ClockIcon className="h-12 w-12 text-yellow-600" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">
              Payment Pending
            </h2>
            <p className="text-gray-600 text-center mb-8">
              Your payment is being processed. This may take a few minutes.
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-yellow-800">
                <strong>Order ID:</strong> {order_id}
              </p>
            </div>
            <button
              onClick={handleContinue}
              className="w-full bg-primary-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-primary-700 transition-colors"
            >
              Back to Billing
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentSuccessPage;

