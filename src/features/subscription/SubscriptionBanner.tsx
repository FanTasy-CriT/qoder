import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getSubscriptionStatus } from './api/subscription';
import { startStripeCheckout } from './api/startStripeCheckout';
import { Button } from '@/components/ui/button';

export const SubscriptionBanner: React.FC = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['subscription-status'],
    queryFn: getSubscriptionStatus,
  });

  if (isLoading) return null;
  if (error) return null;



  if (data?.status === 'active') {
    return (
      <div className="bg-green-100 text-green-800 p-3 rounded mb-4 text-center">
        You are subscribed to the <b>{data.plan || 'Pro'}</b> plan. Thank you!
      </div>
    );
  }

  if (data?.status === 'trial') {
    let daysLeft = 0;
    let hoursLeft = 0;
    let minutesLeft = 0;
    let secondsLeft = 0;
    if (data.trial_ends_at) {
      const now = new Date();
      const end = new Date(data.trial_ends_at);
      let ms = end.getTime() - now.getTime();
      daysLeft = Math.max(Math.floor(ms / (1000 * 60 * 60 * 24)), 0);
      ms = ms % (1000 * 60 * 60 * 24);
      hoursLeft = Math.max(Math.floor(ms / (1000 * 60 * 60)), 0);
      ms = ms % (1000 * 60 * 60);
      minutesLeft = Math.max(Math.floor(ms / (1000 * 60)), 0);
      ms = ms % (1000 * 60);
      secondsLeft = Math.max(Math.floor(ms / 1000), 0);
    }
    return (
      <div className="bg-blue-100 text-blue-800 p-3 rounded mb-4 text-center">
        <b>7-day free trial</b> active. {daysLeft} day{daysLeft !== 1 ? 's' : ''} {hoursLeft} hour{hoursLeft !== 1 ? 's' : ''} {minutesLeft} min{minutesLeft !== 1 ? 's' : ''} {secondsLeft} sec{secondsLeft !== 1 ? 's' : ''} left.<br />
        <Button className="mt-2" onClick={startStripeCheckout}>
          Subscribe to Pro
        </Button>
      </div>
    );
  }

  if (data?.status === 'inactive' || data?.status === 'none' || !data?.status) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
        <div className="bg-yellow-100 text-yellow-800 p-6 rounded shadow-lg text-center max-w-md">
          <h2 className="text-xl font-bold mb-2">Subscription Required</h2>
          <p className="mb-4">Your subscription is inactive. Please subscribe to continue using the app.</p>
          <Button className="mt-2" onClick={startStripeCheckout}>
            Subscribe to Pro
          </Button>
        </div>
      </div>
    );
  }
};
