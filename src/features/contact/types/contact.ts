export interface ContactFormData {
  email: string;
  subject: string;
  category: 'general' | 'technical' | 'feature' | 'billing' | 'other';
  message: string;
  attachments?: File[];
  userAgent?: string;
  url?: string;
}

export interface ContactSupportResponse {
  id: string;
  message: string;
  ticketNumber?: string;
  estimatedResponseTime?: string;
}

export interface ContactFormProps {
  onSuccess?: (response: ContactSupportResponse) => void;
  onCancel?: () => void;
  variant?: "dialog" | "widget" | "inline";
  className?: string;
}

export type ContactCategory = {
  value: ContactFormData['category'];
  label: string;
  description?: string;
};

export const CONTACT_CATEGORIES: ContactCategory[] = [
  { value: 'general', label: 'General Inquiry', description: 'General questions about our service' },
  { value: 'technical', label: 'Technical Issue', description: 'Bug reports or technical problems' },
  { value: 'feature', label: 'Feature Request', description: 'Request new features or improvements' },
  { value: 'billing', label: 'Billing & Subscription', description: 'Questions about billing or subscriptions' },
  { value: 'other', label: 'Other', description: 'Anything else we can help with' },
];