import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { getSubscriptionStatus } from "./api/subscription";
import { startStripeCheckout } from "./api/startStripeCheckout";
import { Button } from "@/components/ui/button";

export const SubscriptionBanner: React.FC = () => {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "yearly">("monthly");
  const { data, isLoading, error } = useQuery({
    queryKey: ["subscription-status"],
    queryFn: getSubscriptionStatus,
  });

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

  if (isLoading) return null;
  if (error) return null;

  // Remove the active subscription message completely
  if (data?.status === "active") {
    return null;
  }

  if (data?.status === "trial") {
    let daysLeft = 0;
    if (data.trial_ends_at) {
      const now = new Date();
      const end = new Date(data.trial_ends_at);
      const ms = end.getTime() - now.getTime();
      daysLeft = Math.max(Math.floor(ms / (1000 * 60 * 60 * 24)), 0);
    }
    return (
      <div className="bg-blue-50 text-blue-700 px-4 py-3 text-sm text-center border-b border-blue-100">
        <div className="flex items-center justify-center space-x-4">
          <span className="font-medium">
            {daysLeft} day{daysLeft !== 1 ? "s" : ""} left in trial
          </span>
          
          <div className="flex items-center space-x-2">
            <div className="flex bg-white rounded-md p-1">
              <button
                className={`px-2 py-1 text-xs rounded ${
                  selectedPlan === "monthly" 
                    ? "bg-blue-500 text-white" 
                    : "text-blue-700 hover:bg-blue-100"
                }`}
                onClick={() => setSelectedPlan("monthly")}
              >
                Monthly
              </button>
              <button
                className={`px-2 py-1 text-xs rounded ${
                  selectedPlan === "yearly" 
                    ? "bg-blue-500 text-white" 
                    : "text-blue-700 hover:bg-blue-100"
                }`}
                onClick={() => setSelectedPlan("yearly")}
              >
                Yearly (Save 20%)
              </button>
            </div>
            
            <Button
              variant="link"
              size="sm"
              className="h-auto p-0 text-blue-700 font-medium underline hover:text-blue-800"
              onClick={handleQuickSubscribe}
            >
              Subscribe to Pro {selectedPlan === "yearly" ? "Yearly" : "Monthly"}
            </Button>
            
            <Button
              variant="link"
              size="sm"
              className="h-auto p-0 text-blue-700 font-medium underline hover:text-blue-800"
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
                className={`px-3 py-2 text-sm rounded ${
                  selectedPlan === "monthly" 
                    ? "bg-yellow-600 text-white" 
                    : "bg-white text-yellow-800 hover:bg-yellow-50"
                }`}
                onClick={() => setSelectedPlan("monthly")}
              >
                Monthly
              </button>
              <button
                className={`px-3 py-2 text-sm rounded ${
                  selectedPlan === "yearly" 
                    ? "bg-yellow-600 text-white" 
                    : "bg-white text-yellow-800 hover:bg-yellow-50"
                }`}
                onClick={() => setSelectedPlan("yearly")}
              >
                Yearly (Save 20%)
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
