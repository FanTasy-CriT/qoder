import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getSubscriptionStatus } from "./api/subscription";
import { startStripeCheckout } from "./api/startStripeCheckout";
import { Button } from "@/components/ui/button";

export const SubscriptionBanner: React.FC = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["subscription-status"],
    queryFn: getSubscriptionStatus,
  });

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
      <div className="bg-blue-50 text-blue-700 px-4 py-2 text-sm text-center border-b border-blue-100">
        <span className="font-medium">
          {daysLeft} day{daysLeft !== 1 ? "s" : ""} left in trial
        </span>
        {" • "}
        <Button
          variant="link"
          size="sm"
          className="h-auto p-0 text-blue-700 font-medium underline hover:text-blue-800"
          onClick={startStripeCheckout}
        >
          Subscribe to Pro
        </Button>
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
          <Button className="mt-2" onClick={startStripeCheckout}>
            Subscribe to Pro
          </Button>
        </div>
      </div>
    );
  }
};
