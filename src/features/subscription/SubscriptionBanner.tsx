import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { getSubscriptionStatus } from "./api/subscription";
import { startStripeCheckout } from "./api/startStripeCheckout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export const SubscriptionBanner: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "yearly">("monthly");
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // Only fetch subscription status if user is authenticated
  const { data, isLoading, error } = useQuery({
    queryKey: ["subscription-status"],
    queryFn: getSubscriptionStatus,
    enabled: !!user, // Only run query if user exists
    retry: (failureCount, error: any) => {
      // Don't retry on 401/403 errors
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        return false;
      }
      return failureCount < 3;
    },
    refetchOnWindowFocus: false,
  });

  // Real-time countdown effect
  useEffect(() => {
    if (!data?.trial_ends_at) return;

    const updateCountdown = () => {
      const now = new Date();
      const end = new Date(data.trial_ends_at!);
      const ms = Math.max(end.getTime() - now.getTime(), 0);

      const days = Math.floor(ms / (1000 * 60 * 60 * 24));
      const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((ms % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    // Update immediately
    updateCountdown();

    // Then update every second
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [data?.trial_ends_at]);

  const handleUpgrade = () => {
    navigate('/pricing');
  };

  const handleQuickSubscribe = async () => {
    try {
      await startStripeCheckout(selectedPlan);
    } catch (error) {
      console.error('Error starting checkout:', error);
    }
  };

  // Don't show banner if user is not authenticated
  if (!user) return null;
  
  // Don't show banner while loading or if there's an auth error
  if (isLoading) return null;
  if (error && (error as any)?.response?.status === 403) return null;
  if (error && (error as any)?.response?.status === 401) return null;

  // Remove the active subscription message completely
  if (data?.status === "active") {
    return null;
  }

  if (data?.status === "trial") {
    const { days, hours, minutes, seconds } = timeLeft;
    const isExpiringSoon = days === 0 && hours < 24;
    
    return (
      <div className={`px-4 py-3 text-sm text-center border-b transition-colors ${
        isExpiringSoon 
          ? 'bg-red-50 text-red-700 border-red-200' 
          : 'bg-blue-50 text-blue-700 border-blue-100'
      }`}>
        <div className="flex items-center justify-center space-x-4">
          <span className="font-medium">
            {days > 0 ? (
              <>
                {days} day{days !== 1 ? "s" : ""}, {hours} hour{hours !== 1 ? "s" : ""} left in trial
              </>
            ) : hours > 0 ? (
              <>
                {hours}h {minutes}m {seconds}s left in trial
              </>
            ) : (
              <>
                {minutes}m {seconds}s left in trial
              </>
            )}
            {isExpiringSoon && (
              <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                ⚠️ Expiring Soon
              </span>
            )}
          </span>
          
          <div className="flex items-center space-x-2">
            <div className="flex bg-white rounded-md p-1 shadow-sm">
              <button
                className={`px-2 py-1 text-xs rounded transition-colors ${
                  selectedPlan === "monthly" 
                    ? isExpiringSoon ? "bg-red-500 text-white" : "bg-blue-500 text-white"
                    : isExpiringSoon ? "text-red-700 hover:bg-red-100" : "text-blue-700 hover:bg-blue-100"
                }`}
                onClick={() => setSelectedPlan("monthly")}
              >
                Monthly
              </button>
              <button
                className={`px-2 py-1 text-xs rounded transition-colors ${
                  selectedPlan === "yearly" 
                    ? isExpiringSoon ? "bg-red-500 text-white" : "bg-blue-500 text-white"
                    : isExpiringSoon ? "text-red-700 hover:bg-red-100" : "text-blue-700 hover:bg-blue-100"
                }`}
                onClick={() => setSelectedPlan("yearly")}
              >
                Yearly (Save $121)
              </button>
            </div>
            
            <Button
              variant="link"
              size="sm"
              className={`h-auto p-0 font-medium underline transition-colors ${
                isExpiringSoon 
                  ? "text-red-700 hover:text-red-800" 
                  : "text-blue-700 hover:text-blue-800"
              }`}
              onClick={handleQuickSubscribe}
            >
              Subscribe to Pro {selectedPlan === "yearly" ? "Yearly" : "Monthly"}
            </Button>
            
            <Button
              variant="link"
              size="sm"
              className={`h-auto p-0 font-medium underline transition-colors ${
                isExpiringSoon 
                  ? "text-red-700 hover:text-red-800" 
                  : "text-blue-700 hover:text-blue-800"
              }`}
              onClick={handleUpgrade}
            >
              View Plans
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (data?.status === "inactive" || data?.status === "none" || !data?.status) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
        <div className="bg-yellow-100 text-yellow-800 p-6 rounded shadow-lg text-center max-w-md">
          <h2 className="text-xl font-bold mb-2">Subscription Required</h2>
          <p className="mb-4">
            Your subscription is inactive. Please subscribe to continue using
            the app.
          </p>
          
          <div className="space-y-3">
            <div className="flex justify-center space-x-2">
              <button
                className={`px-3 py-2 text-sm rounded transition-colors ${
                  selectedPlan === "monthly" 
                    ? "bg-yellow-600 text-white" 
                    : "bg-white text-yellow-800 hover:bg-yellow-50"
                }`}
                onClick={() => setSelectedPlan("monthly")}
              >
                Monthly ($35/mo)
              </button>
              <button
                className={`px-3 py-2 text-sm rounded transition-colors ${
                  selectedPlan === "yearly" 
                    ? "bg-yellow-600 text-white" 
                    : "bg-white text-yellow-800 hover:bg-yellow-50"
                }`}
                onClick={() => setSelectedPlan("yearly")}
              >
                Yearly ($299/yr - Save $121)
              </button>
            </div>
            
            <div className="space-y-2">
              <Button className="w-full" onClick={handleQuickSubscribe}>
                Subscribe to Pro {selectedPlan === "yearly" ? "Yearly" : "Monthly"}
              </Button>
              
              <Button variant="outline" className="w-full" onClick={handleUpgrade}>
                View All Plans
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
