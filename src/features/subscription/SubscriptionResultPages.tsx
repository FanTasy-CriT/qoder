import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { getSubscriptionStatus } from "./api/subscription";

export function SubscriptionSuccess() {
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["subscription-status"],
    queryFn: getSubscriptionStatus,
  });

  useEffect(() => {
    refetch();
  }, [refetch]);

  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-lg">
        Loading subscription status...
      </div>
    );
  if (error)
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-lg text-red-600">
        Error loading subscription status.
      </div>
    );

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="bg-gradient-to-br from-green-100 to-green-50 border border-green-300 rounded-2xl shadow-xl px-10 py-8 flex flex-col items-center max-w-lg w-full">
        <svg
          width="56"
          height="56"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          className="mb-4 text-green-500"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
        <h1 className="text-3xl font-bold mb-2 text-green-800">
          Subscription Successful!
        </h1>
        <p className="mb-2 text-lg">
          Your current plan: <b>{data?.plan || "Unknown"}</b>
        </p>
        {data?.plan_type && (
          <p className="mb-2 text-lg">
            Billing: <b>{data.plan_type} billing</b>
          </p>
        )}
        <p className="mb-6 text-green-700">
          Status: <b>{data?.status || "Unknown"}</b>
        </p>
        <button
          onClick={() => navigate("/")}
          className="bg-green-500 hover:bg-green-600 text-white font-semibold px-6 py-2 rounded-lg shadow transition"
        >
          Go to App
        </button>
      </div>
    </div>
  );
}

export function SubscriptionCancel() {
  const navigate = useNavigate();
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="bg-gradient-to-br from-red-100 to-yellow-50 border border-red-200 rounded-2xl shadow-xl px-10 py-8 flex flex-col items-center max-w-lg w-full">
        <svg
          width="56"
          height="56"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          className="mb-4 text-red-400"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
        <h1 className="text-3xl font-bold mb-2 text-red-700">
          Subscription Cancelled
        </h1>
        <p className="mb-4 text-lg text-red-600">
          Your subscription was not completed.
          <br />
          You can try again at any time.
        </p>
        <button
          onClick={() => navigate("/")}
          className="bg-red-500 hover:bg-red-600 text-white font-semibold px-6 py-2 rounded-lg shadow transition"
        >
          Back to App
        </button>
      </div>
    </div>
  );
}
