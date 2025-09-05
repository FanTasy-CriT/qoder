import { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogDescription,
  DialogPortal,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { AuthResponse, AuthTokens } from "@/types/api";
import { useAuth } from "@/hooks/use-auth";
import {
  Sparkles,
  MessageSquare,
  Brain,
  ArrowRight,
  CheckCircle,
  Zap,
  Users,
  ChevronDown,
  MoreHorizontal,
  Home,
  Plus,
  Settings,
  Star,
} from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/utils/cn";

import journeyAILogoFull from "@/assets/logo/JourneyAI-Logo-Full.svg";

import { LoginForm } from "./login-form";
import { RegistrationForm } from "./registration-form";
import { ProfileSetupForm } from "./profile-setup-form";
import { EmailVerificationForm } from "./email-verification-form";
import { useUser } from "@/libs/auth";

type AuthSteps = "login" | "registration" | "email-verification" | "profile-setup";

// Realistic background mockup of the Journey AI interface
const JourneyAIBackgroundMockup = () => (
  <div className="absolute inset-0 w-full h-full overflow-hidden">
    <div className="flex h-full w-full">
      {/* Sidebar Mockup */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="w-4 h-4 bg-gray-400 rounded"></div>
              </div>
              <div>
                <div className="w-20 h-3 bg-gray-200 rounded mb-1"></div>
                <div className="w-16 h-2 bg-gray-100 rounded"></div>
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </div>
        </div>

        {/* Sidebar Content */}
        <div className="flex-1 p-4 space-y-4 overflow-y-auto">
          {/* Notifications */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse"></div>
              <span className="font-medium text-gray-900">
                3 new lead insights ready
              </span>
            </div>
          </div>

          {/* General Section */}
          <div>
            <div className="text-xs font-medium text-gray-500 mb-3">
              WORKSPACE
            </div>
            <div className="space-y-1">
              <div className="flex items-center space-x-3 p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                <Home className="w-4 h-4" />
                <span className="text-sm">Dashboard</span>
                <div className="ml-auto w-4 h-4 bg-gray-500 rounded-full text-white text-xs flex items-center justify-center">
                  3
                </div>
              </div>
              <div className="flex items-center space-x-3 p-2 text-gray-900 bg-gray-100 rounded-lg">
                <Plus className="w-4 h-4" />
                <span className="text-sm font-medium">New Chat</span>
              </div>
              <div className="flex items-center space-x-3 p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                <Settings className="w-4 h-4" />
                <span className="text-sm">Templates</span>
              </div>
            </div>
          </div>

          {/* Active Sessions */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="text-xs font-medium text-gray-500">
                ACTIVE CHATS
              </div>
              <div className="w-5 h-5 bg-gray-100 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between p-2 text-gray-900 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center space-x-3">
                  <MessageSquare className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium">
                    Lead Generation Strategy
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-1 h-1 bg-gray-500 rounded-full animate-bounce"></div>
                  <div
                    className="w-1 h-1 bg-gray-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  ></div>
                  <div
                    className="w-1 h-1 bg-gray-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                </div>
              </div>

              {[
                { name: "Q4 Sales Pipeline", icon: "📊", status: "processing" },
                { name: "Customer Onboarding", icon: "🎯", status: "complete" },
                { name: "Email Automation", icon: "✉️", status: "active" },
                { name: "Competitor Analysis", icon: "🔍", status: "draft" },
                { name: "Pricing Strategy", icon: "💰", status: "active" },
              ].map((session, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2 text-gray-700 hover:bg-gray-50 rounded-lg group"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-sm">{session.icon}</span>
                    <span className="text-xs font-medium">{session.name}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {session.status === "processing" && (
                      <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse"></div>
                    )}
                    {session.status === "complete" && (
                      <div className="w-2 h-2 bg-gray-600 rounded-full"></div>
                    )}
                    {session.status === "active" && (
                      <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                    )}
                    {session.status === "draft" && (
                      <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                    )}
                    <MoreHorizontal className="w-3 h-3 opacity-0 group-hover:opacity-100" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Files & Data */}
          <div>
            <div className="text-xs font-medium text-gray-500 mb-3">
              RECENT FILES
            </div>
            <div className="space-y-1">
              {[
                { name: "Q4_Prospects.csv", size: "2.4MB", type: "csv" },
                { name: "Email_Templates.docx", size: "890KB", type: "doc" },
                { name: "Sales_Analysis.pdf", size: "1.2MB", type: "pdf" },
              ].map((file, i) => (
                <div
                  key={i}
                  className="flex items-center space-x-3 p-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                >
                  <div className="w-6 h-6 bg-gray-100 rounded flex items-center justify-center">
                    <span className="text-xs font-bold text-gray-600">
                      {file.type.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-gray-900 truncate">
                      {file.name}
                    </div>
                    <div className="text-xs text-gray-500">{file.size}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-200 space-y-3">
          <div className="w-full h-8 bg-gray-100 rounded-lg flex items-center justify-center">
            <span className="text-xs text-gray-500">Invite Teammate</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
            <div className="flex-1">
              <div className="w-16 h-3 bg-gray-200 rounded mb-1"></div>
              <div className="w-24 h-2 bg-gray-100 rounded"></div>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-gray-50 flex flex-col">
        {/* Header */}
        <div className="bg-gray-50 border-b border-gray-200 p-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-white border border-gray-200 rounded-lg p-2">
              <img src={journeyAILogoFull} alt="Journey AI" className="w-16" />
              <div className="text-xs text-gray-600">GPT-4.1</div>
              <ChevronDown className="w-3 h-3 text-gray-400" />
            </div>

            {/* Active Process Indicator */}
            <div className="flex items-center space-x-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1">
              <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-gray-700 font-medium">
                Analyzing 247 leads...
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Notifications */}
            <div className="relative">
              <div className="w-8 h-8 bg-white border border-gray-200 rounded-lg flex items-center justify-center">
                <span className="text-sm">🔔</span>
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-gray-500 rounded-full text-white text-xs flex items-center justify-center">
                5
              </div>
            </div>

            {/* Files */}
            <div className="bg-white border border-gray-200 rounded-lg px-3 py-2">
              <div className="flex items-center space-x-2">
                <span className="text-sm">📁</span>
                <span className="text-sm text-gray-600">Files</span>
                <div className="w-4 h-4 bg-gray-500 rounded-full text-white text-xs flex items-center justify-center">
                  3
                </div>
              </div>
            </div>

            {/* Artifacts */}
            <div className="bg-white border border-gray-200 rounded-lg px-3 py-2">
              <div className="flex items-center space-x-2">
                <Star className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Artifacts</span>
                <div className="w-4 h-4 bg-gray-500 rounded-full text-white text-xs flex items-center justify-center">
                  12
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 p-6 flex flex-col">
          <div className="max-w-4xl mx-auto w-full h-full flex flex-col">
            {/* Chat Messages */}
            <div className="flex-1 space-y-3 overflow-hidden">
              {/* System Message */}
              <div className="flex justify-center">
                <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1">
                  <p className="text-xs text-gray-800">
                    💡 AI analyzed your CRM data and found 47 high-value
                    prospects
                  </p>
                </div>
              </div>

              {/* Earlier conversation snippet */}
              <div className="flex justify-end">
                <div className="bg-gray-700 text-white rounded-2xl px-3 py-2 max-w-[60%]">
                  <p className="text-xs">
                    Analyze our Q4 sales performance vs competitors
                  </p>
                </div>
              </div>

              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl px-3 py-2 max-w-[75%] shadow-sm">
                  <div className="space-y-2 text-xs">
                    <div className="bg-gray-50 border border-gray-200 rounded p-2">
                      <div className="font-medium text-gray-900">
                        📈 Performance Gap Identified
                      </div>
                      <div className="text-gray-700 mt-1">
                        Conversion rate 23% below industry avg
                      </div>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded p-2">
                      <div className="font-medium text-gray-900">
                        💪 Strength: Lead Volume +45%
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Main conversation */}
              <div className="flex justify-end">
                <div className="bg-gray-900 text-white rounded-2xl px-4 py-3 max-w-[70%]">
                  <p className="text-sm">
                    Help me create a follow-up email sequence for new leads in
                    our SaaS pipeline
                  </p>
                </div>
              </div>

              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 max-w-[80%] shadow-sm">
                  <p className="text-sm text-gray-900 mb-3">
                    I'll help you create an effective follow-up sequence! Here's
                    a 5-email series for SaaS leads:
                  </p>

                  <div className="space-y-2 text-xs text-gray-700">
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                      <div className="font-medium text-gray-900">
                        📧 Email 1: Welcome & Value (Day 1)
                      </div>
                      <div className="text-gray-700 mt-1">
                        Thank for interest + key benefit highlight
                      </div>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                      <div className="font-medium text-gray-900">
                        📊 Email 2: Social Proof (Day 3)
                      </div>
                      <div className="text-gray-700 mt-1">
                        Case study + customer testimonials
                      </div>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                      <div className="font-medium text-gray-900">
                        🎯 Email 3: Demo Invitation (Day 5)
                      </div>
                      <div className="text-gray-700 mt-1">
                        Personalized demo offer + calendar link
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <div className="bg-gray-700 text-white rounded-2xl px-3 py-2 max-w-[60%]">
                  <p className="text-xs">
                    This looks great! Can you customize email 2 for enterprise
                    prospects specifically?
                  </p>
                </div>
              </div>

              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 max-w-[80%] shadow-sm">
                  <p className="text-sm text-gray-900 mb-2">
                    Absolutely! Here's the enterprise-focused version:
                  </p>

                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs">
                    <div className="font-medium text-gray-900 mb-2">
                      🏢 Subject: How [Similar Company] Increased Revenue 40%
                    </div>
                    <div className="text-gray-700 space-y-1">
                      <div>• Enterprise security & compliance features</div>
                      <div>• ROI case study with Fortune 500 client</div>
                      <div>• Scalability for 10,000+ users</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* More conversation */}
              <div className="flex justify-end">
                <div className="bg-gray-700 text-white rounded-2xl px-3 py-2 max-w-[60%]">
                  <p className="text-xs">
                    Can you also generate subject line variations for A/B
                    testing?
                  </p>
                </div>
              </div>

              {/* AI Tools showcase */}
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 max-w-[85%] shadow-sm">
                  <p className="text-sm text-gray-900 mb-3">
                    Generated 12 subject line variations for testing:
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-gray-50 border border-gray-200 rounded p-2">
                      <div className="font-medium text-gray-900">
                        🚀 Power Words
                      </div>
                      <div className="text-gray-700 mt-1">
                        "Boost Revenue 40% in Q1"
                      </div>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded p-2">
                      <div className="font-medium text-gray-900">
                        🤝 Personal
                      </div>
                      <div className="text-gray-700 mt-1">
                        "Like [Company], you can..."
                      </div>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded p-2">
                      <div className="font-medium text-gray-900">
                        ⚡ Urgency
                      </div>
                      <div className="text-gray-700 mt-1">
                        "Last chance for Q4 goals"
                      </div>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded p-2">
                      <div className="font-medium text-gray-900">
                        📊 Data-driven
                      </div>
                      <div className="text-gray-700 mt-1">
                        "94% see ROI in 30 days"
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 bg-gray-50 rounded p-2">
                    <div className="text-xs text-gray-600">
                      📈 Predicted open rates: 23.4% - 41.2%
                    </div>
                  </div>
                </div>
              </div>

              {/* Typing indicator with tools */}
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
                  <div className="flex items-center space-x-2 text-xs text-gray-600 mb-2">
                    <span>🧠</span>
                    <span>Analyzing competitor pricing strategies...</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Activity Panel */}
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
          {/* Activity Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900">
                Activity Feed
              </h3>
              <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse"></div>
              </div>
            </div>
            <div className="text-xs text-gray-500">
              Real-time insights • 23 updates today
            </div>
          </div>

          {/* Activity Content */}
          <div className="flex-1 p-4 space-y-4 overflow-y-auto">
            {/* Lead Scoring Update */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <span className="text-sm">🎯</span>
                </div>
                <div className="flex-1">
                  <div className="text-xs font-medium text-gray-900">
                    Lead Score Updated
                  </div>
                  <div className="text-xs text-gray-700 mt-1">
                    Acme Corp moved to "Hot Lead" (94/100)
                  </div>
                  <div className="text-xs text-gray-600 mt-1">2 min ago</div>
                </div>
              </div>
            </div>

            {/* Email Campaign */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <span className="text-sm">📧</span>
                </div>
                <div className="flex-1">
                  <div className="text-xs font-medium text-gray-900">
                    Campaign Performance
                  </div>
                  <div className="text-xs text-gray-700 mt-1">
                    "Q4 Demo" - 43% open rate (+12%)
                  </div>
                  <div className="text-xs text-gray-600 mt-1">5 min ago</div>
                </div>
              </div>
            </div>

            {/* AI Insights */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <span className="text-sm">🧠</span>
                </div>
                <div className="flex-1">
                  <div className="text-xs font-medium text-gray-900">
                    AI Insight Generated
                  </div>
                  <div className="text-xs text-gray-700 mt-1">
                    Best time to contact: Tuesday 2-4pm
                  </div>
                  <div className="text-xs text-gray-600 mt-1">12 min ago</div>
                </div>
              </div>
            </div>

            {/* Competition Alert */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <span className="text-sm">⚠️</span>
                </div>
                <div className="flex-1">
                  <div className="text-xs font-medium text-gray-900">
                    Competitor Alert
                  </div>
                  <div className="text-xs text-gray-700 mt-1">
                    Salesforce lowered pricing by 15%
                  </div>
                  <div className="text-xs text-gray-600 mt-1">18 min ago</div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="border-t border-gray-200 pt-4">
              <div className="text-xs font-medium text-gray-500 mb-3">
                QUICK ACTIONS
              </div>
              <div className="space-y-2">
                <button className="w-full text-left bg-gray-50 hover:bg-gray-100 rounded-lg p-3 text-xs">
                  <div className="flex items-center space-x-3">
                    <span>📊</span>
                    <span className="font-medium">Generate Weekly Report</span>
                  </div>
                </button>
                <button className="w-full text-left bg-gray-50 hover:bg-gray-100 rounded-lg p-3 text-xs">
                  <div className="flex items-center space-x-3">
                    <span>📞</span>
                    <span className="font-medium">Schedule Follow-ups</span>
                  </div>
                </button>
                <button className="w-full text-left bg-gray-50 hover:bg-gray-100 rounded-lg p-3 text-xs">
                  <div className="flex items-center space-x-3">
                    <span>🎯</span>
                    <span className="font-medium">Update Lead Scores</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Team Activity */}
            <div className="border-t border-gray-200 pt-4">
              <div className="text-xs font-medium text-gray-500 mb-3">
                TEAM ACTIVITY
              </div>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-gray-500 rounded-full text-white text-xs flex items-center justify-center">
                    JD
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-medium text-gray-900">
                      John D. closed 3 deals
                    </div>
                    <div className="text-xs text-gray-500">
                      Team revenue +$45K
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-gray-600 rounded-full text-white text-xs flex items-center justify-center">
                    SM
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-medium text-gray-900">
                      Sarah M. added 12 prospects
                    </div>
                    <div className="text-xs text-gray-500">
                      Pipeline +$120K value
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-gray-700 rounded-full text-white text-xs flex items-center justify-center">
                    MK
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-medium text-gray-900">
                      Mike K. created template
                    </div>
                    <div className="text-xs text-gray-500">
                      "Enterprise Outreach V2"
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Input */}
        <div className="p-6 relative">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white border border-gray-300 rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="w-48 h-4 bg-gray-100 rounded"></div>
                <div className="flex space-x-2">
                  <div className="w-6 h-6 bg-gray-100 rounded"></div>
                  <div className="w-6 h-6 bg-gray-100 rounded"></div>
                </div>
              </div>
            </div>
            <div className="text-center mt-2">
              <div className="w-64 h-3 bg-gray-100 rounded mx-auto"></div>
            </div>
          </div>

          {/* Floating AI Suggestions */}
          <div className="absolute bottom-24 right-8 bg-white border border-gray-200 rounded-lg shadow-lg p-3 max-w-xs">
            <div className="flex items-start space-x-2">
              <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center">
                <span className="text-xs">💡</span>
              </div>
              <div>
                <div className="text-xs font-medium text-gray-900">
                  AI Suggestion
                </div>
                <div className="text-xs text-gray-700 mt-1">
                  Try: "Create LinkedIn outreach sequence for SaaS prospects"
                </div>
              </div>
            </div>
          </div>

          {/* Floating Progress */}
          <div className="absolute bottom-40 left-8 bg-white border border-gray-200 rounded-lg shadow-lg p-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                <span className="text-sm">📈</span>
              </div>
              <div>
                <div className="text-xs font-medium text-gray-900">
                  Pipeline Health
                </div>
                <div className="text-xs text-gray-700">
                  $2.3M qualified • +23% this week
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Status Bar */}
        <div className="bg-gray-50 border-t border-gray-200 px-6 py-3">
          <div className="flex items-center justify-between text-xs text-gray-600">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                <span>Connected</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>🔄</span>
                <span>Syncing CRM data...</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>📊</span>
                <span>247 active leads</span>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <span>⚡</span>
                <span>API: 99.9% uptime</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>💾</span>
                <span>Last backup: 2 min ago</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Custom overlay that includes our background
const CustomDialogOverlay = ({ children }: { children: React.ReactNode }) => (
  <DialogPortal>
    <div className="fixed inset-0 z-50">
      {/* Background mockup */}
      <JourneyAIBackgroundMockup />
      {/* Light blur overlay - much more subtle */}
      <div className="absolute inset-0 backdrop-blur-sm bg-white/30" />
      {/* Dialog content */}
      {children}
    </div>
  </DialogPortal>
);

const FeatureCard = ({
  icon: Icon,
  title,
  description,
}: {
  icon: any;
  title: string;
  description: string;
}) => (
  <div className="flex items-start space-x-3 p-4 rounded-lg bg-white/30 border border-white/40 backdrop-blur-sm">
    <div className="flex-shrink-0">
      <Icon className="h-5 w-5 text-gray-700" />
    </div>
    <div>
      <h4 className="font-semibold text-gray-900 text-sm">{title}</h4>
      <p className="text-gray-700 text-xs mt-1 leading-relaxed">
        {description}
      </p>
    </div>
  </div>
);

const AuthLeftPanel = ({ step }: { step: AuthSteps }) => {
  const isProfileSetup = step === "profile-setup";

  if (isProfileSetup) {
    return (
      <div className="hidden lg:flex flex-1 bg-white/20 backdrop-blur-xl p-6 sm:p-12 flex-col justify-center border-r border-white/30">
        <div className="max-w-lg">
          <div className="flex items-center space-x-3 mb-6 sm:mb-8">
            <CheckCircle className="h-6 w-6 sm:h-8 sm:w-8 text-gray-600" />
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Almost There!</h2>
          </div>
          <p className="text-gray-700 text-base sm:text-lg mb-8 sm:mb-10 leading-relaxed">
            Just one more step to personalize your JourneyAI experience. Tell us
            how you'd like to be addressed.
          </p>
          <div className="space-y-4 sm:space-y-5">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="w-2 h-2 sm:w-3 sm:h-3 bg-gray-600 rounded-full"></div>
              <span className="text-gray-800 font-medium text-sm sm:text-base">
                Account created successfully
              </span>
            </div>
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="w-2 h-2 sm:w-3 sm:h-3 bg-gray-500 rounded-full animate-pulse"></div>
              <span className="text-gray-800 font-medium text-sm sm:text-base">
                Setting up your profile...
              </span>
            </div>
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="w-2 h-2 sm:w-3 sm:h-3 bg-gray-400 rounded-full"></div>
              <span className="text-gray-600 text-sm sm:text-base">Ready to explore JourneyAI</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="hidden lg:flex flex-1 bg-white/20 backdrop-blur-xl p-6 sm:p-12 flex-col justify-center border-r border-white/30">
      <div className="max-w-lg">
        <Badge className="bg-white/50 text-gray-800 border-white/40 mb-6 sm:mb-8 w-fit backdrop-blur-sm">
          <Sparkles className="h-3 w-3 mr-2" />
          Sales Assistant
        </Badge>

        <h1 className="text-3xl sm:text-4xl font-bold mb-5 sm:mb-6 leading-tight text-gray-900">
          AI Assistants for Sales Teams
        </h1>

        <p className="text-gray-700 text-base sm:text-lg mb-8 sm:mb-10 leading-relaxed">
          Specialized AI tools for every step of your sales process. Research
          prospects, craft personalized outreach, and find lookalike leads.
        </p>

        <div className="space-y-3 sm:space-y-4 mb-8 sm:mb-10">
          <FeatureCard
            icon={Brain}
            title="Deep Prospect Intelligence"
            description="Instantly understand your prospects with comprehensive company and contact insights"
          />
          <FeatureCard
            icon={Zap}
            title="Personalized Outreach"
            description="Create messages that resonate with your prospects and drive meaningful conversations"
          />
          <FeatureCard
            icon={Users}
            title="Scale Your Success"
            description="Find more qualified leads and replicate your best-performing sales strategies"
          />
        </div>

        <div className="flex items-center text-gray-600 text-sm">
          <div className="flex -space-x-2 mr-3 sm:mr-4">
            <div className="w-6 h-6 sm:w-7 sm:h-7 bg-gray-100/80 rounded-full border-2 border-white flex items-center justify-center backdrop-blur-sm">
              <div className="w-2 h-2 sm:w-3 sm:h-3 bg-gray-500 rounded-full"></div>
            </div>
            <div className="w-6 h-6 sm:w-7 sm:h-7 bg-gray-100/80 rounded-full border-2 border-white flex items-center justify-center backdrop-blur-sm">
              <div className="w-2 h-2 sm:w-3 sm:h-3 bg-gray-600 rounded-full"></div>
            </div>
            <div className="w-6 h-6 sm:w-7 sm:h-7 bg-gray-100/80 rounded-full border-2 border-white flex items-center justify-center backdrop-blur-sm">
              <div className="w-2 h-2 sm:w-3 sm:h-3 bg-gray-700 rounded-full"></div>
            </div>
          </div>
          <span>Built for sales professionals</span>
        </div>
      </div>
    </div>
  );
};

const RenderTitle = ({ step }: { step: AuthSteps }) => {
  if (step === "login") {
    return "Welcome back";
  } else if (step === "registration") {
    return "Get started today";
  } else if (step === "email-verification") {
    return "Verify your email";
  }
  return "Tell us about yourself";
};

const RenderSubtitle = ({ step }: { step: AuthSteps }) => {
  if (step === "login") {
    return "Sign in to continue your AI journey";
  } else if (step === "registration") {
    return "Create your account and unlock the power of AI";
  } else if (step === "email-verification") {
    return "Please enter the verification code sent to your email";
  }
  return "Customize your experience";
};

const RenderForm = ({
  step,
  registrationTokens,
  onSuccessfulRegistration,
  onSuccessfulProfileSetup,
  onVerificationSuccess,
  verificationEmail,
}: {
  step: AuthSteps;
  registrationTokens: AuthTokens | null;
  onSuccessfulRegistration: (data: AuthResponse | { 
    verificationRequired: true; 
    email: string;
  }) => void;
  onSuccessfulProfileSetup: () => void;
  onVerificationSuccess?: (tokens: AuthResponse) => void;
  verificationEmail?: string;
}) => {
  if (step === "login") {
    return <LoginForm />;
  } else if (step === "registration") {
    return <RegistrationForm onSuccess={onSuccessfulRegistration} />;
  } else if (step === "email-verification" && verificationEmail) {
    return (
      <EmailVerificationForm
        email={verificationEmail}
        onSuccess={onVerificationSuccess!}
      />
    );
  }
  return (
    <ProfileSetupForm
      onSuccess={onSuccessfulProfileSetup}
      registrationTokens={registrationTokens}
    />
  );
};

const RenderButton = ({
  step,
  handleButtonClick,
}: {
  step: AuthSteps;
  handleButtonClick: (nextStep: AuthSteps) => void;
}) => {
  if (step === "login") {
    return (
      <div className="text-center">
        <span className="text-gray-600">Don't have an account?</span>{" "}
        <Button
          variant="link"
          className="p-0 h-auto text-gray-900 font-semibold hover:text-gray-700"
          onClick={() => handleButtonClick("registration")}
        >
          Sign up for free
          <ArrowRight className="h-3 w-3 ml-1" />
        </Button>
      </div>
    );
  } else if (step === "registration" || step === "email-verification") {
    return (
      <div className="text-center">
        <span className="text-gray-600">Already have an account?</span>{" "}
        <Button
          variant="link"
          className="p-0 h-auto text-gray-900 font-semibold hover:text-gray-700"
          onClick={() => handleButtonClick("login")}
        >
          Sign in
        </Button>
      </div>
    );
  }
  return null;
};

export const AuthDialog = ({ isOpen }: { isOpen: boolean }) => {
  const { handleSetAuthTokens, handleSaveAuthTokens, handleSetUser } =
    useAuth();
  const [currentStep, setCurrentStep] = useState<AuthSteps>("login");
  const [registrationTokens, setRegistrationTokens] =
    useState<AuthTokens | null>(null);
  const [verificationEmail, setVerificationEmail] = useState<string>("");
  const [isProcessingAuth, setIsProcessingAuth] = useState(false);

  const {
    data: user,
    refetch,
    error: userError,
  } = useUser(registrationTokens?.access_token ?? null);

  const handleSetNextStep = (nextStep: AuthSteps) => {
    setCurrentStep(nextStep);
  };

  const handleRegisterSuccess = (data: AuthResponse | { 
    verificationRequired: true; 
    email: string;
  }) => {
    if ('verificationRequired' in data && data.verificationRequired) {
      setVerificationEmail(data.email);
      handleSetNextStep("email-verification");
    } else {
      setRegistrationTokens(data as AuthResponse);
      handleSetNextStep("profile-setup");
    }
  };

  const handleVerificationSuccess = (tokens: AuthResponse) => {
    const authTokens: AuthTokens = {
    access_token: tokens.access_token,
    api_key: tokens.api_key
  };
  setRegistrationTokens(authTokens);
  handleSetNextStep("profile-setup");
  };


  const handleProfileSetupSuccess = async () => {
    if (registrationTokens && !isProcessingAuth) {
      setIsProcessingAuth(true);

      try {
        // Set tokens in auth provider
        handleSetAuthTokens(registrationTokens);
        handleSaveAuthTokens(registrationTokens);

        // Wait a brief moment for localStorage to be set
        await new Promise((resolve) => setTimeout(resolve, 100));

        // Refetch user data
        await refetch();
      } catch (error) {
        console.error("Error during authentication setup:", error);
        // Reset to registration step on error
        setCurrentStep("registration");
        setRegistrationTokens(null);
        setIsProcessingAuth(false);
      }
    }
  };

  useEffect(() => {
    if (user && isProcessingAuth) {
      handleSetUser(user);
      setIsProcessingAuth(false);
    }
  }, [user, isProcessingAuth, handleSetUser]);

  // Handle user fetch errors
  useEffect(() => {
    if (userError && registrationTokens) {
      console.error("Error fetching user data:", userError);
      // Reset to registration on user fetch error
      setCurrentStep("registration");
      setRegistrationTokens(null);
      setIsProcessingAuth(false);
    }
  }, [userError, registrationTokens]);

  return (
    <Dialog open={isOpen}>
      <CustomDialogOverlay>
        <DialogPrimitive.Content
          className={cn(
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 translate-x-[-50%] translate-y-[-50%] duration-200",
            "w-[95vw] max-w-[95vw] sm:!max-w-[1400px] sm:!w-[1400px] h-[90vh] sm:h-auto max-h-[90vh] p-0 overflow-hidden rounded-xl border border-white/30 shadow-2xl bg-white/20 backdrop-blur-2xl"
          )}
        >
          <div className="flex h-full w-full">
            <AuthLeftPanel step={currentStep} />

            <div className="flex-1 lg:flex-[2] flex flex-col justify-center p-6 sm:p-12 bg-white/30 backdrop-blur-xl min-w-[300px] sm:min-w-[500px]">
              <div className="max-w-lg mx-auto w-full flex flex-col h-full">
                <div className="text-center mb-8 sm:mb-10">
                  <img
                    src={journeyAILogoFull}
                    alt="Journey AI Logo"
                    width={120}
                    className="mx-auto mb-6 sm:mb-8"
                  />
                  <DialogTitle className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">
                    <RenderTitle step={currentStep} />
                  </DialogTitle>
                  <DialogDescription className="text-gray-600 text-base sm:text-lg">
                    <RenderSubtitle step={currentStep} />
                  </DialogDescription>
                </div>

                <div className="space-y-6 sm:space-y-8 flex-grow flex flex-col justify-center">
                  <RenderForm
                    step={currentStep}
                    registrationTokens={registrationTokens}
                    onSuccessfulRegistration={handleRegisterSuccess}
                    onSuccessfulProfileSetup={handleProfileSetupSuccess}
                    onVerificationSuccess={handleVerificationSuccess}
                    verificationEmail={verificationEmail}
                  />
                </div>

                <div className="mt-8 sm:mt-10">
                  <RenderButton
                    step={currentStep}
                    handleButtonClick={handleSetNextStep}
                  />
                </div>

                {(currentStep === "login" ||
                  currentStep === "registration" ||
                  currentStep === "email-verification") && (
                  <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-gray-200">
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-6 text-sm text-gray-500">
                      <span className="flex items-center">
                        <span className="mr-1 sm:mr-2">🔒</span>
                        Secure & Private
                      </span>
                      <span className="hidden sm:inline">•</span>
                      <span className="flex items-center">
                        <span className="mr-1 sm:mr-2">⚡</span>
                        Instant Setup
                      </span>
                      <span className="hidden sm:inline">•</span>
                      <span className="flex items-center">
                        <span className="mr-1 sm:mr-2">🎯</span>
                        Personalized
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </DialogPrimitive.Content>
      </CustomDialogOverlay>
    </Dialog>
  );
};
