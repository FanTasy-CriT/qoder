import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { useConfirmNavigation } from '@/providers/streaming';
import { getSubscriptionStatus } from './api/subscription';
import { cancelSubscription } from './api/cancelSubscription';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';

export function AccountSubscription() {
  console.log('AccountSubscription mounted');
  const navigate = useNavigate();
  const confirmNavigation = useConfirmNavigation();
  const queryClient = useQueryClient();
  const { data: subscription, isLoading, error } = useQuery({
    queryKey: ["subscription-status"],
    queryFn: getSubscriptionStatus,
  });

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [cancelError, setCancelError] = React.useState<string | null>(null);

  const cancelMutation = useMutation({
    mutationFn: cancelSubscription,
    onSuccess: (data) => {
      if (data.success && data.status === 'inactive') {
  queryClient.invalidateQueries({ queryKey: ["subscription-status"] });
        setDialogOpen(false);
        setCancelError(null);
      } else {
        setCancelError('Failed to cancel subscription.');
      }
    },
    onError: () => {
      setCancelError('Failed to cancel subscription.');
    },
  });

  console.log('isLoading:', isLoading, 'error:', error, 'subscription:', subscription);
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Subscription</CardTitle>
        </CardHeader>
        <CardContent>
          <div>Loading subscription details...</div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    console.error('Subscription error:', error);
    return (
      <Card>
        <CardHeader>
          <CardTitle>Subscription</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-red-600">Error loading subscription details.</div>
        </CardContent>
      </Card>
    );
  }

  if (subscription?.status === "active") {
    console.log('Rendering active subscription');
    return (
      <Card>
        <CardHeader>
          <CardTitle>Current Subscription</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span>Plan:</span>
            <Badge variant="secondary">{subscription.plan}</Badge>
          </div>
          {subscription.plan_type && (
            <div className="flex items-center justify-between">
              <span>Billing:</span>
              <Badge variant="outline">{subscription.plan_type} billing</Badge>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span>Status:</span>
            <Badge variant="default">Active</Badge>
          </div>
          <div className="space-y-2 pt-4">
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => {
                (async () => {
                  const ok = await confirmNavigation();
                  if (ok) navigate('/pricing');
                })();
              }}
            >
              Change Plan
            </Button>
            {/* Cancel Subscription Button and Dialog */}
            <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <AlertDialogTrigger asChild>
                <Button 
                  variant="destructive" 
                  className="w-full"
                  onClick={() => setDialogOpen(true)}
                >
                  Cancel Subscription
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel Subscription?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to cancel your subscription? This will immediately remove premium features and set your account to inactive.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                {cancelError && (
                  <div className="text-red-600 mb-2">{cancelError}</div>
                )}
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
                  <AlertDialogAction asChild>
                    <Button 
                      variant="destructive"
                      onClick={() => cancelMutation.mutate()}
                      disabled={cancelMutation.isPending}
                    >
                      {cancelMutation.isPending ? 'Cancelling...' : 'Confirm Cancel'}
                    </Button>
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            {/* Future: Customer portal link */}
            <Button 
              variant="outline" 
              className="w-full"
              disabled
              title="Coming soon"
            >
              Manage Billing (Coming Soon)
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (subscription?.status === "trial") {
    console.log('Rendering trial subscription');
    let daysLeft = 0;
    if (subscription.trial_ends_at) {
      const now = new Date();
      const end = new Date(subscription.trial_ends_at);
      const ms = end.getTime() - now.getTime();
      daysLeft = Math.max(Math.floor(ms / (1000 * 60 * 60 * 24)), 0);
    }

    return (
      <Card>
        <CardHeader>
          <CardTitle>Trial Subscription</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span>Status:</span>
            <Badge variant="secondary">Trial</Badge>
          </div>
          
          <div className="flex items-center justify-between">
            <span>Days remaining:</span>
            <Badge variant={daysLeft <= 3 ? "destructive" : "default"}>
              {daysLeft} day{daysLeft !== 1 ? 's' : ''} left
            </Badge>
          </div>
          
          <Button 
            className="w-full"
            onClick={() => {
              (async () => {
                const ok = await confirmNavigation();
                if (ok) navigate('/pricing');
              })();
            }}
          >
            Subscribe to Pro
          </Button>
        </CardContent>
      </Card>
    );
  }

  console.log('Rendering no active subscription');
  return (
    <Card>
      <CardHeader>
        <CardTitle>No Active Subscription</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-600 mb-4">
          Subscribe to unlock all features of JourneyAI.
        </p>
        <Button 
          className="w-full"
          onClick={() => navigate('/pricing')}
        >
          Subscribe to Pro
        </Button>
        <div className="mt-4 text-xs text-red-600">Debug: If you see this, no subscription status matched.</div>
      </CardContent>
    </Card>
  );
}
