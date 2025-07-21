export default function SubscriptionSuccess() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Subscription Successful!</h1>
      <p className="mb-4">
        Thank you for subscribing. Your account has been upgraded.
      </p>
      <a href="/" className="text-blue-600 underline">
        Go to App
      </a>
    </div>
  );
}
