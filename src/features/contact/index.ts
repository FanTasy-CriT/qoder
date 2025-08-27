// Types
export type {
  ContactFormData,
  ContactSupportResponse,
  ContactFormProps,
  ContactCategory,
} from './types/contact';

export {
  CONTACT_CATEGORIES,
} from './types/contact';

// API
export {
  contactFormSchema,
  useContactSupport,
  getBrowserInfo,
  getCurrentUrl,
  type ContactFormInput,
} from './api/contact-support';

// Components
export { ContactForm } from './components/contact-form';
export { 
  ContactFormDialog,
  ContactSupportButton,
  ContactSupportMenuItem,
} from './components/contact-form-dialog';
export { 
  ContactFormFloating,
  useContactWidget,
} from './components/contact-form-floating';