import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { getSubscriptionStatus } from './api/subscription';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function AccountSubscription() {
  const navigate = useNavigate();
  const { data: subscription, isLoading, error } = useQuery({
    queryKey: ["subscription-status"],
    queryFn: getSubscriptionStatus,
  });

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
              <Badge variant="outline">
                {subscription.plan_type} billing
              </Badge>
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
              onClick={() => navigate('/pricing')}
            >
              Change Plan
            </Button>
            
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
            onClick={() => navigate('/pricing')}
          >
            Subscribe to Pro
          </Button>
        </CardContent>
      </Card>
    );
  }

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
      </CardContent>
    </Card>
  );
}
