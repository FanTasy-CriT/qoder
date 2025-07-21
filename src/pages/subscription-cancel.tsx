export default function SubscriptionCancel() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Subscription Cancelled</h1>
      <p className="mb-4">
        Your subscription was not completed. You can try again at any time.
      </p>
      <a href="/" className="text-blue-600 underline">
        Back to App
      </a>
    </div>
  );
}
