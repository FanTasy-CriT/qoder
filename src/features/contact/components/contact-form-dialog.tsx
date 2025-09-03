import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ContactForm } from "./contact-form";
import { cn } from "@/utils/cn";
import { 
  HelpCircle, 
  MessageSquare, 
  Mail,
  CheckCircle,
  X
} from "lucide-react";
import type { ContactSupportResponse } from "../types/contact";

interface ContactFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  triggerClassName?: string;
}

export function ContactFormDialog({
  open,
  onOpenChange,
  title = "Contact Support",
  description = "Need help? We're here to assist you. Send us a message and we'll respond as soon as possible.",
}: ContactFormDialogProps) {
  const [isSuccess, setIsSuccess] = useState(false);
  const [ticketInfo, setTicketInfo] = useState<ContactSupportResponse | null>(null);

  const handleSuccess = (response: ContactSupportResponse) => {
    setTicketInfo(response);
    setIsSuccess(true);
    
    // Auto-close after 3 seconds on success
    setTimeout(() => {
      handleClose();
    }, 3000);
  };

  const handleClose = () => {
    setIsSuccess(false);
    setTicketInfo(null);
    onOpenChange(false);
  };

  if (isSuccess && ticketInfo) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center text-center space-y-4 py-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-gray-900">
                Message Sent Successfully!
              </h3>
              <p className="text-gray-600">
                {ticketInfo.message || "We've received your message and will get back to you soon."}
              </p>
              
              {ticketInfo.ticketNumber && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-800">
                    <span className="font-medium">Ticket Number:</span> {ticketInfo.ticketNumber}
                  </p>
                  {ticketInfo.estimatedResponseTime && (
                    <p className="text-sm text-blue-600 mt-1">
                      Expected response: {ticketInfo.estimatedResponseTime}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleClose}
                variant="outline"
                className="flex-1"
              >
                Close
              </Button>
              <Button
                onClick={() => {
                  setIsSuccess(false);
                  setTicketInfo(null);
                }}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                Send Another Message
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold text-gray-900">
                  {title}
                </DialogTitle>
                <DialogDescription className="text-gray-600 mt-1">
                  {description}
                </DialogDescription>
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="mt-6">
          <ContactForm
            variant="dialog"
            onSuccess={handleSuccess}
            onCancel={() => onOpenChange(false)}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Contact Support Button Trigger Component
interface ContactSupportButtonProps {
  variant?: "default" | "outline" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
  children?: React.ReactNode;
}

export function ContactSupportButton({
  variant = "outline",
  size = "default",
  className,
  children,
}: ContactSupportButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setOpen(true)}
        className={cn("flex items-center gap-2", className)}
      >
        {children || (
          <>
            <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            Contact Support
          </>
        )}
      </Button>
      
      <ContactFormDialog
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}

// Help Menu Item Component
interface ContactSupportMenuItemProps {
  onClick?: () => void;
  className?: string;
}

export function ContactSupportMenuItem({
  onClick,
  className,
}: ContactSupportMenuItemProps) {
  const [open, setOpen] = useState(false);

  const handleClick = () => {
    setOpen(true);
    onClick?.();
  };

  return (
    <>
      <button
        onClick={handleClick}
        className={cn(
          "flex w-full items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors",
          className
        )}
      >
        <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
        Contact Support
      </button>
      
      <ContactFormDialog
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}