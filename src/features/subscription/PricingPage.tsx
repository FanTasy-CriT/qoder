import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { getAvailablePlans } from './api/subscription';
import { startStripeCheckout } from './api/startStripeCheckout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function PricingPage() {
  const navigate = useNavigate();
  const { data: plans, isLoading, error } = useQuery({
    queryKey: ['available-plans'],
    queryFn: getAvailablePlans,
  });

  const handlePlanSelect = async (planType: "monthly" | "yearly") => {
    try {
      await startStripeCheckout(planType);
    } catch (error) {
      console.error('Error starting checkout:', error);
      // You could show a toast notification here
      alert('Failed to start checkout. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-lg">Loading plans...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-lg text-red-600">
          Error loading plans. Please try again later.
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
        <p className="text-gray-600 text-lg">
          Unlock the full potential of JourneyAI with our Pro subscription
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {plans?.plans.map((plan) => (
          <Card 
            key={plan.id} 
            className={`relative ${plan.type === 'yearly' ? 'border-blue-500 shadow-lg' : ''}`}
          >
            {plan.discount && (
              <Badge 
                className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-500"
              >
                {plan.discount}
              </Badge>
            )}
            
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">
                {plan.name} - {plan.type === 'monthly' ? 'Monthly' : 'Yearly'}
              </CardTitle>
              <div className="text-gray-600">
                Billed {plan.interval}ly
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-semibold">Features included:</h4>
                <ul className="space-y-1">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center">
                      <svg 
                        className="w-4 h-4 text-green-500 mr-2" 
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                      >
                        <path 
                          fillRule="evenodd" 
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                          clipRule="evenodd" 
                        />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
              
              <Button 
                onClick={() => handlePlanSelect(plan.type as "monthly" | "yearly")}
                className="w-full"
                size="lg"
              >
                Select {plan.name} {plan.type === 'monthly' ? 'Monthly' : 'Yearly'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center mt-8">
        <Button 
          variant="outline" 
          onClick={() => navigate(-1)}
        >
          ← Back
        </Button>
      </div>
    </div>
  );
}
