import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/utils/cn";
import { 
  Loader2, 
  Upload, 
  X, 
  CheckCircle, 
  AlertCircle,
  Mail,
  MessageSquare,
  Tag,
} from "lucide-react";
import { toast } from "sonner";

import {
  contactFormSchema,
  useContactSupport,
  getBrowserInfo,
  getCurrentUrl,
  type ContactFormInput,
} from "../api/contact-support";
import {
  CONTACT_CATEGORIES,
  type ContactFormProps,
  type ContactSupportResponse,
} from "../types/contact";

export function ContactForm({ 
  onSuccess, 
  onCancel, 
  variant = "dialog",
  className 
}: ContactFormProps) {
  const { user } = useAuth();
  const [attachments, setAttachments] = useState<File[]>([]);
  const [lastResponse, setLastResponse] = useState<ContactSupportResponse | null>(null);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const form = useForm<ContactFormInput>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      email: user?.email || "",
      subject: "",
      category: undefined,
      message: "",
      attachments: [],
      userAgent: getBrowserInfo(),
      url: getCurrentUrl(),
    },
  });

  const contactSupportMutation = useContactSupport({
    mutationConfig: {
      onSuccess: (response) => {
        setSubmitStatus('success');
        setLastResponse(response);
        toast.success("Support request submitted successfully!", {
          description: response.ticketNumber 
            ? `Your ticket number is ${response.ticketNumber}`
            : "We'll get back to you soon.",
          duration: 5000,
        });
        form.reset();
        setAttachments([]);
        onSuccess?.(response);
      },
      onError: (error) => {
        setSubmitStatus('error');
        toast.error("Failed to submit support request", {
          description: "Please try again or contact us directly.",
          duration: 4000,
        });
        console.error("Contact support error:", error);
      },
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const newAttachments = [...attachments, ...files].slice(0, 3); // Max 3 files
    
    // Check total file size (10MB limit)
    const totalSize = newAttachments.reduce((sum, file) => sum + file.size, 0);
    const maxSize = 10 * 1024 * 1024; // 10MB
    
    if (totalSize > maxSize) {
      toast.error("File size limit exceeded", {
        description: "Maximum total file size is 10MB",
      });
      return;
    }
    
    setAttachments(newAttachments);
    form.setValue('attachments', newAttachments);
  };

  const removeAttachment = (index: number) => {
    const newAttachments = attachments.filter((_, i) => i !== index);
    setAttachments(newAttachments);
    form.setValue('attachments', newAttachments);
  };

  const onSubmit = (data: ContactFormInput) => {
    const formData = {
      ...data,
      attachments,
      userAgent: getBrowserInfo(),
      url: getCurrentUrl(),
    };
    
    contactSupportMutation.mutate(formData);
  };

  const isLoading = contactSupportMutation.isPending;

  if (submitStatus === 'success' && variant === 'widget') {
    return (
      <div className={cn("p-6 text-center", className)}>
        <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Message Sent Successfully!
        </h3>
        <div className="space-y-2 mb-4">
          <p className="text-sm text-gray-600">
            We'll get back to you soon via email.
          </p>
          {lastResponse?.ticketNumber && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm font-medium text-blue-900">
                Ticket Number: {lastResponse.ticketNumber}
              </p>
              {lastResponse.estimatedResponseTime && (
                <p className="text-xs text-blue-700 mt-1">
                  Expected response: {lastResponse.estimatedResponseTime}
                </p>
              )}
            </div>
          )}
        </div>
        <Button
          onClick={() => {
            setSubmitStatus('idle');
            setLastResponse(null);
            form.reset();
            setAttachments([]);
          }}
          variant="outline"
          size="sm"
        >
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header for standalone variants */}
      {variant !== 'widget' && (
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-semibold text-gray-900">
            Contact Support
          </h2>
          <p className="text-gray-600">
            Need help? We're here to assist you. Send us a message and we'll respond as soon as possible.
          </p>
        </div>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Email Field */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Mail className="w-4 h-4" />
                  Email Address
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="email"
                    placeholder="your.email@example.com"
                    className="contact-form-field"
                    disabled={!!user?.email}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Subject Field */}
          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <MessageSquare className="w-4 h-4" />
                  Subject
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="Brief description of your inquiry"
                    className="contact-form-field"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Category Field */}
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Tag className="w-4 h-4" />
                  Category
                </FormLabel>
                <Select onValueChange={field.onChange} value={field.value ?? ''}>
                  <FormControl>
                    <SelectTrigger className="contact-form-field h-12">
                      <SelectValue placeholder="Choose the type of support you need" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="z-[10050]">
                    {CONTACT_CATEGORIES.map((category) => (
                      <SelectItem 
                        key={category.value} 
                        value={category.value}
                        className="cursor-pointer hover:bg-gray-50 focus:bg-blue-50 py-3"
                      >
                        <div className="flex flex-col items-start w-full">
                          <div className="font-medium text-gray-900 text-sm">
                            {category.label}
                          </div>
                          {category.description && (
                            <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                              {category.description}
                            </div>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Message Field */}
          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Message
                </FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Please describe your inquiry in detail..."
                    className="min-h-[120px] contact-form-field resize-none"
                    maxLength={2000}
                  />
                </FormControl>
                <FormDescription className="text-xs text-gray-500">
                  {field.value?.length || 0}/2000 characters
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* File Attachments */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700 block">
              Attachments (Optional)
            </label>
            
            {attachments.length > 0 && (
              <div className="space-y-2">
                {attachments.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded-md border"
                  >
                    <div className="flex items-center space-x-2">
                      <Upload className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-700 truncate">
                        {file.name}
                      </span>
                      <span className="text-xs text-gray-500">
                        ({(file.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeAttachment(index)}
                      className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {attachments.length < 3 && (
              <div className="relative">
                <input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif"
                />
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-gray-400 transition-colors">
                  <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">
                    Click to upload files or drag and drop
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Max 3 files, 10MB total. PDF, DOC, TXT, PNG, JPG
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Status Alerts */}
          {submitStatus === 'error' && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Failed to submit your support request. Please try again or contact us directly.
              </AlertDescription>
            </Alert>
          )}
          
          {submitStatus === 'success' && variant !== 'widget' && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Your support request has been submitted successfully! We'll get back to you soon.
              </AlertDescription>
            </Alert>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isLoading}
                className="flex-1 md:flex-none"
              >
                Cancel
              </Button>
            )}
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending...
                </>
              ) : (
                'Send Message'
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
