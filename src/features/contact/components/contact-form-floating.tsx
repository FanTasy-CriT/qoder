import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ContactForm } from "./contact-form";
import { cn } from "@/utils/cn";
import { 
  HelpCircle, 
  X, 
  Minimize2,
  MessageSquare,
  ChevronUp,
} from "lucide-react";

interface ContactFormFloatingProps {
  position?: "bottom-right" | "bottom-left";
  offset?: {
    bottom?: number;
    right?: number;
    left?: number;
  };
  className?: string;
}

export function ContactFormFloating({
  position = "bottom-right",
  offset = { bottom: 24, right: 24 },
  className,
}: ContactFormFloatingProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [hasUnreadMessage, setHasUnreadMessage] = useState(false);

  // Load widget state from localStorage
  useEffect(() => {
    const savedState = localStorage.getItem('contact-widget-state');
    if (savedState) {
      try {
        const { isOpen: savedIsOpen, isMinimized: savedIsMinimized } = JSON.parse(savedState);
        setIsOpen(savedIsOpen);
        setIsMinimized(savedIsMinimized);
      } catch (error) {
        console.error('Failed to parse contact widget state:', error);
      }
    }
  }, []);

  // Save widget state to localStorage
  useEffect(() => {
    localStorage.setItem('contact-widget-state', JSON.stringify({
      isOpen,
      isMinimized,
    }));
  }, [isOpen, isMinimized]);

  const handleToggleWidget = () => {
    if (isOpen) {
      setIsOpen(false);
      setIsMinimized(false);
    } else {
      setIsOpen(true);
      setIsMinimized(false);
      setHasUnreadMessage(false);
    }
  };

  const handleMinimize = () => {
    setIsMinimized(true);
  };

  const handleMaximize = () => {
    setIsMinimized(false);
  };

  const handleSuccess = () => {
    // Keep the widget open but show success state
  };

  const handleClose = () => {
    setIsOpen(false);
    setIsMinimized(false);
  };

  const positionClasses = {
    'bottom-right': `bottom-[${offset.bottom}px] right-[${offset.right}px]`,
    'bottom-left': `bottom-[${offset.bottom}px] left-[${offset.left}px]`,
  };

  return (
    <div 
      className={cn(
        "fixed z-[9999] transition-all duration-300 ease-in-out",
        positionClasses[position],
        className
      )}
      style={{
        bottom: offset.bottom,
        right: position === 'bottom-right' ? offset.right : undefined,
        left: position === 'bottom-left' ? offset.left : undefined,
      }}
    >
      <style>
        {`
          @keyframes float-in {
            0% {
              opacity: 0;
              transform: scale(0.8) translateY(20px);
            }
            100% {
              opacity: 1;
              transform: scale(1) translateY(0px);
            }
          }
          
          @keyframes float-out {
            0% {
              opacity: 1;
              transform: scale(1) translateY(0px);
            }
            100% {
              opacity: 0;
              transform: scale(0.8) translateY(20px);
            }
          }
          
          @keyframes pulse-ring {
            0% {
              transform: scale(1);
              opacity: 1;
            }
            100% {
              transform: scale(1.5);
              opacity: 0;
            }
          }
          
          .animate-float-in {
            animation: float-in 0.3s ease-out forwards;
          }
          
          .animate-float-out {
            animation: float-out 0.3s ease-in forwards;
          }
          
          .pulse-ring {
            animation: pulse-ring 2s cubic-bezier(0.455, 0.03, 0.515, 0.955) infinite;
          }
          
          @media (max-width: 640px) {
            .contact-form-card {
              width: calc(100vw - 4rem) !important;
              max-width: calc(100vw - 8rem) !important;
              height: 70vh !important;
              max-height: 70vh !important;
            }
          }
        `}
      </style>

      {/* Floating Contact Widget */}
      {isOpen ? (
        <Card
          className={cn(
            "w-[420px] h-[600px] shadow-2xl border-gray-200 flex flex-col overflow-hidden animate-float-in contact-form-card",
            "rounded-2xl bg-white"
          )}
        >
          {/* Header */}
          <div className="bg-white border-b border-gray-200 px-4 py-3 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Contact Support</h3>
                <p className="text-xs text-gray-500">We're here to help</p>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              {!isMinimized && (
                <Button
                  onClick={handleMinimize}
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                  title="Minimize"
                >
                  <Minimize2 className="w-3 h-3" />
                </Button>
              )}
              <Button
                onClick={handleClose}
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                title="Close"
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          </div>

          {/* Content */}
          {!isMinimized ? (
            <div className="flex-1 overflow-y-auto p-4">
              <ContactForm
                variant="widget"
                onSuccess={handleSuccess}
                onCancel={handleClose}
                className="h-full"
              />
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center p-4">
              <div className="text-center">
                <Button
                  onClick={handleMaximize}
                  variant="ghost"
                  className="flex flex-col items-center gap-2 h-auto py-4 px-6 hover:bg-gray-50"
                >
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                  <span className="text-sm text-gray-600">Click to expand</span>
                </Button>
              </div>
            </div>
          )}
        </Card>
      ) : (
        /* Floating Action Button */
        <div className="relative">
          {/* Notification ring */}
          {hasUnreadMessage && (
            <div className="absolute inset-0 rounded-full bg-blue-500 pulse-ring" />
          )}
          
          <Button
            onClick={handleToggleWidget}
            className={cn(
              "h-12 w-12 sm:h-14 sm:w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-200",
              "bg-blue-600 hover:bg-blue-700 text-white border-0",
              "relative z-10"
            )}
            title="Contact Support"
          >
            <HelpCircle className="w-5 h-5 sm:w-6 sm:h-6" />
          </Button>
          
          {/* Notification badge */}
          {hasUnreadMessage && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center z-20">
              <span className="text-xs text-white font-medium">!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Hook to control the floating widget from anywhere in the app
export function useContactWidget() {
  const [isVisible, setIsVisible] = useState(true);

  const showWidget = () => setIsVisible(true);
  const hideWidget = () => setIsVisible(false);
  const toggleWidget = () => setIsVisible(prev => !prev);

  return {
    isVisible,
    showWidget,
    hideWidget,
    toggleWidget,
  };
}
