import { api } from "@/libs/axios";
import { type MutationConfig } from "@/libs/react-query";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import type { ContactFormData, ContactSupportResponse } from "../types/contact";

// Validation schema for contact form
export const contactFormSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  subject: z.string()
    .min(5, "Subject must be at least 5 characters")
    .max(100, "Subject must not exceed 100 characters"),
  category: z.enum(['general', 'technical', 'feature', 'billing', 'other'], {
    required_error: "Please select a category",
  }),
  message: z.string()
    .min(20, "Message must be at least 20 characters")
    .max(2000, "Message must not exceed 2000 characters"),
  attachments: z.array(z.instanceof(File))
    .max(3, "Maximum 3 files allowed")
    .optional(),
  userAgent: z.string().optional(),
  url: z.string().optional(),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;

// API function to submit contact support request
export const submitContactSupportApi = async (
  data: ContactFormData
): Promise<ContactSupportResponse> => {
  // Create FormData for file uploads if attachments exist
  const formData = new FormData();
  
  // Add basic form fields
  formData.append('email', data.email);
  formData.append('subject', data.subject);
  formData.append('category', data.category);
  formData.append('message', data.message);
  
  // Add optional fields
  if (data.userAgent) {
    formData.append('userAgent', data.userAgent);
  }
  if (data.url) {
    formData.append('url', data.url);
  }
  
  // Add attachments if present
  if (data.attachments && data.attachments.length > 0) {
    data.attachments.forEach((file, index) => {
      formData.append(`attachment_${index}`, file);
    });
  }

  const response = await api.post("/support/contact", formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response as unknown as ContactSupportResponse;
};

// React Query hook configuration type
type UseContactSupportMutationConfig = {
  mutationConfig?: MutationConfig<typeof submitContactSupportApi>;
};

// React Query hook for contact support mutation
export const useContactSupport = ({
  mutationConfig,
}: UseContactSupportMutationConfig = {}) => {
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: submitContactSupportApi,
    onSuccess: (...args) => {
      // Invalidate any relevant queries if needed
      queryClient.invalidateQueries({
        queryKey: ['support'],
      });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};

// Helper function to get browser and system information
export const getBrowserInfo = (): string => {
  const userAgent = navigator.userAgent;
  const platform = navigator.platform;
  const language = navigator.language;
  
  return `${userAgent} | Platform: ${platform} | Language: ${language}`;
};

// Helper function to get current page URL
export const getCurrentUrl = (): string => {
  return window.location.href;
};
