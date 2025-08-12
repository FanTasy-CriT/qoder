import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { getAvailablePlans } from './api/subscription';
import { startStripeCheckout } from './api/startStripeCheckout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// Static plan data with improved pricing and features
const staticPlans = {
  monthly: {
    id: 'monthly-pro',
    name: 'Pro',
    type: 'monthly' as const,
    price: 35,
    currency: '$',
    period: 'month',
    features: [
      'Access to the full JourneyAI assistant suite',
      'Unlimited client, ICP and company context',
      'Unlimited assistant + deal thread history',
      'Access to all new assistants'
    ]
  },
  yearly: {
    id: 'yearly-pro',
    name: 'Pro',
    type: 'yearly' as const,
    price: 299,
    currency: '$',
    period: 'year',
    savings: 'Save $121/year',
    features: [
      'Access to the full JourneyAI assistant suite',
      'Unlimited client, ICP and company context',
      'Unlimited assistant + deal thread history',
      'Access to all new assistants'
    ]
  }
};

export function PricingPage() {
  const navigate = useNavigate();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  
  // Keep the API call for future dynamic pricing
  const { isLoading } = useQuery({
    queryKey: ['available-plans'],
    queryFn: getAvailablePlans,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const handlePlanSelect = async (planType: "monthly" | "yearly") => {
    try {
      await startStripeCheckout(planType);
    } catch (error) {
      console.error('Error starting checkout:', error);
      alert('Failed to start checkout. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4 py-12">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Take Your Sales Journey to the Next Level
          </h1>
          <p className="text-gray-600 text-xl max-w-2xl mx-auto">
            Unlock the full potential of JourneyAI with our Pro subscription and transform your sales process
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="flex justify-center mb-10">
          <div className="bg-white rounded-lg p-1 shadow-md">
            <div className="flex">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-6 py-2 rounded-md font-medium transition-all ${
                  billingCycle === 'monthly'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`px-6 py-2 rounded-md font-medium transition-all relative ${
                  billingCycle === 'yearly'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Annual
                <Badge className="absolute -top-2 -right-2 bg-green-500 text-xs px-1 py-0">
                  Save
                </Badge>
              </button>
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Monthly Plan */}
            <Card className={`relative transition-all duration-300 ${
              billingCycle === 'monthly' 
                ? 'ring-2 ring-blue-500 shadow-xl scale-105' 
                : 'opacity-60 hover:opacity-80'
            }`}>
              <CardHeader className="text-center pb-8">
                <CardTitle className="text-2xl font-bold text-gray-800">
                  Monthly Plan
                </CardTitle>
                <div className="mt-4">
                  <div className="flex items-baseline justify-center">
                    <span className="text-5xl font-bold text-blue-600">$35</span>
                    <span className="text-gray-500 ml-2">/month</span>
                  </div>
                  <p className="text-gray-600 mt-2">Billed monthly</p>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  {staticPlans.monthly.features.map((feature, index) => (
                    <div key={index} className="flex items-start">
                      <svg 
                        className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" 
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                      >
                        <path 
                          fillRule="evenodd" 
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                          clipRule="evenodd" 
                        />
                      </svg>
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
                
                <Button 
                  onClick={() => handlePlanSelect('monthly')}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  size="lg"
                  disabled={isLoading}
                >
                  Get Started - Monthly
                </Button>
              </CardContent>
            </Card>

            {/* Yearly Plan */}
            <Card className={`relative transition-all duration-300 ${
              billingCycle === 'yearly' 
                ? 'ring-2 ring-blue-500 shadow-xl scale-105' 
                : 'opacity-60 hover:opacity-80'
            }`}>
              {billingCycle === 'yearly' && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-500 px-4 py-1">
                  Best Value - Save $121/year
                </Badge>
              )}
              
              <CardHeader className="text-center pb-8">
                <CardTitle className="text-2xl font-bold text-gray-800">
                  Annual Plan
                </CardTitle>
                <div className="mt-4">
                  <div className="flex items-baseline justify-center">
                    <span className="text-5xl font-bold text-blue-600">$299</span>
                    <span className="text-gray-500 ml-2">/year</span>
                  </div>
                  <p className="text-gray-600 mt-2">
                    Billed annually • 
                    <span className="text-green-600 font-semibold"> Save $121</span>
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    Equivalent to $24.92/month
                  </p>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  {staticPlans.yearly.features.map((feature, index) => (
                    <div key={index} className="flex items-start">
                      <svg 
                        className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" 
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                      >
                        <path 
                          fillRule="evenodd" 
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                          clipRule="evenodd" 
                        />
                      </svg>
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
                
                <Button 
                  onClick={() => handlePlanSelect('yearly')}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  size="lg"
                  disabled={isLoading}
                >
                  Get Started - Annual
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Additional Information */}
        <div className="text-center mt-12">
          <p className="text-gray-600 mb-6">
            All plans include a 7-day free trial • Cancel anytime • No hidden fees
            <br />
            To cancel, e-mail us at <a href="mailto:info@meetjourney.ai" className="text-blue-600 hover:text-blue-800 underline">info@meetjourney.ai</a> and we'll process that manually.
          </p>
          
          <Button 
            variant="outline" 
            onClick={() => navigate(-1)}
            className="mr-4"
          >
            ← Back
          </Button>
          
          <Button 
            variant="ghost"
            onClick={() => {/* Add contact/support link */}}
          >
            Need help choosing? Contact us
          </Button>
        </div>
      </div>
    </div>
  );
}
