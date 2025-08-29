# Contact Form Component Design

## Overview

This document outlines the design and architecture for a Contact Form component that allows users to easily contact support within the JourneyAI application. The component will be easily accessible through multiple entry points, utilize the existing Resend email service integration, and follow the established design patterns while emulating Front.com's clean, professional interface aesthetic.

## Technology Stack & Dependencies

- **React 19.1.0** with TypeScript for component development
- **React Hook Form 7.57.0** with **Zod 3.25.51** for form validation
- **@tanstack/react-query 5.80.2** for API state management
- **Axios 1.9.0** for HTTP requests
- **Tailwind CSS 4.1.8** with Radix UI components for styling
- **Resend** email service (already integrated in forgot password functionality)
- **Lucide React** for icons
- **Framer Motion 12.17.0** for smooth animations

## Architecture

### Component Hierarchy

```mermaid
graph TD
    A[ContactSupport] --> B[ContactFormDialog]
    A --> C[ContactFormFloatingWidget]
    B --> D[ContactForm]
    C --> D
    D --> E[ContactFormAPI]
    E --> F[Resend Service]
    
    G[ChatLayout] --> A
    H[FloatingChatWidget] --> C
    I[UserDropdownMenu] --> A
```

### Feature Structure

```
src/features/contact/
├── api/
│   └── contact-support.tsx          # API functions and React Query hooks
├── components/
│   ├── contact-form.tsx             # Core form component
│   ├── contact-form-dialog.tsx      # Modal version
│   └── contact-form-floating.tsx    # Floating widget version
└── types/
    └── contact.ts                   # TypeScript interfaces
```

### Integration Points

```mermaid
graph LR
    A[ContactSupport Button] --> B[Dialog/Widget]
    C[Help Menu] --> B
    D[User Dropdown] --> B
    E[Error Boundary] --> B
    F[Chat Interface] --> G[Floating Widget]
```

## Component Architecture

### Core Contact Form Component

**Purpose**: Reusable form component that handles user input, validation, and submission

```mermaid
classDiagram
    class ContactForm {
        +email: string
        +subject: string
        +message: string
        +priority: Priority
        +category: Category
        +handleSubmit()
        +resetForm()
        +validateForm()
    }
    
    class ContactFormProps {
        +onSuccess?: Function
        +onCancel?: Function
        +variant?: "dialog" | "widget" | "inline"
    }
    
    ContactForm --> ContactFormProps
```

**Form Fields**:
- **Email** (pre-filled if authenticated, editable for guest users)
- **Subject** (required, max 100 characters)
- **Category** (dropdown: General, Technical Issue, Feature Request, Billing, Other)
- **Priority** (dropdown: Low, Medium, High, Urgent)
- **Message** (required, min 20 characters, max 2000 characters)
- **Attachments** (optional, max 3 files, 10MB total)

### Contact Form Dialog Component

**Purpose**: Modal dialog version for primary access points

```mermaid
sequenceDiagram
    participant User
    participant Button
    participant Dialog
    participant Form
    participant API
    
    User->>Button: Click "Contact Support"
    Button->>Dialog: Open modal
    Dialog->>Form: Render form
    User->>Form: Fill details
    Form->>API: Submit request
    API-->>Form: Success response
    Form->>Dialog: Show success state
    Dialog->>User: Close after 2s
```

### Contact Form Floating Widget

**Purpose**: Always-accessible floating widget similar to chat widget

```mermaid
stateDiagram-v2
    [*] --> Collapsed: Default state
    Collapsed --> Expanded: Click contact button
    Expanded --> FormVisible: Show contact form
    FormVisible --> Submitting: Submit form
    Submitting --> Success: API success
    Submitting --> Error: API error
    Success --> Collapsed: Auto close after 3s
    Error --> FormVisible: Show error message
    FormVisible --> Collapsed: Cancel/Close
```

## API Integration Layer

### Contact Support API Functions

```typescript
// Contact form data structure
interface ContactFormData {
  email: string;
  subject: string;
  category: 'general' | 'technical' | 'feature' | 'billing' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  message: string;
  attachments?: File[];
  userAgent?: string;
  url?: string;
}

// API response structure
interface ContactSupportResponse {
  id: string;
  message: string;
  ticketNumber?: string;
  estimatedResponseTime?: string;
}
```

### Resend Integration Pattern

Following the existing forgot password implementation pattern:

```typescript
// API function using existing Resend service
export const submitContactSupportApi = (
  data: ContactFormData
): Promise<ContactSupportResponse> => 
  api.post("/support/contact", data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });

// React Query hook
export const useContactSupport = ({
  mutationConfig,
}: UseContactSupportMutationConfig) => {
  return useMutation({
    mutationFn: submitContactSupportApi,
    onSuccess: (...args) => {
      // Show success toast
      // Optionally invalidate related queries
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
```

### Form Validation Schema

```typescript
export const contactFormSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  subject: z.string()
    .min(5, "Subject must be at least 5 characters")
    .max(100, "Subject must not exceed 100 characters"),
  category: z.enum(['general', 'technical', 'feature', 'billing', 'other']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  message: z.string()
    .min(20, "Message must be at least 20 characters")
    .max(2000, "Message must not exceed 2000 characters"),
  attachments: z.array(z.instanceof(File))
    .max(3, "Maximum 3 files allowed")
    .optional(),
});
```

## Styling Strategy & Design System

### Front.com-Inspired Design Elements

**Color Palette**: 
- Primary: Dark blue (#1a365d) for primary actions
- Secondary: Light blue (#3182ce) for secondary elements
- Success: Green (#38a169) for success states
- Warning: Amber (#ed8936) for warnings
- Error: Red (#e53e3e) for errors
- Neutral grays for text and backgrounds

**Typography**:
- Headings: MabryPro-Medium font for form titles
- Body text: MabryPro-Regular for form labels and content
- Small text: For helper text and validation messages

**Form Field Styling**:
```css
.contact-form-field {
  @apply h-12 rounded-md border border-gray-300 px-4 py-3;
  @apply focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20;
  @apply disabled:bg-gray-50 disabled:text-gray-500;
  @apply transition-all duration-200 ease-in-out;
}

.contact-form-label {
  @apply text-sm font-medium text-gray-700 mb-2 block;
}

.contact-form-error {
  @apply text-red-600 text-xs mt-1;
}
```

### Component Variants

**Dialog Variant**:
- Modal overlay with backdrop blur
- Centered form with subtle shadow
- Clean white background
- Responsive width (max-w-md on mobile, max-w-lg on desktop)

**Floating Widget Variant**:
- Fixed position bottom-right corner
- Compact collapsed state with contact icon
- Smooth expand/collapse animations
- Maintains state during interactions
- Z-index above other floating elements

**Inline Variant**:
- Full-width form for dedicated contact pages
- Larger form fields and spacing
- Side-by-side layout on desktop

## User Experience & Accessibility

### Accessibility Features

- **Keyboard Navigation**: Full keyboard accessibility with proper focus management
- **Screen Reader Support**: ARIA labels and descriptions for all form elements
- **High Contrast**: Sufficient color contrast ratios (4.5:1 minimum)
- **Focus Indicators**: Clear visual focus indicators
- **Error Handling**: Accessible error messages linked to form fields

### User Workflows

#### Primary Contact Flow
```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Form
    participant API
    participant Support
    
    User->>UI: Click "Contact Support"
    UI->>Form: Open contact form
    User->>Form: Fill required fields
    Form->>Form: Validate input
    User->>Form: Submit form
    Form->>API: Send contact request
    API->>Support: Create ticket via Resend
    API-->>Form: Return ticket ID
    Form->>User: Show success with ticket number
    Support-->>User: Send confirmation email
```

#### Error Handling Flow
```mermaid
graph TD
    A[Form Submission] --> B{Validation}
    B -->|Invalid| C[Show Field Errors]
    B -->|Valid| D[Submit to API]
    D --> E{API Response}
    E -->|Success| F[Show Success Message]
    E -->|Error| G{Error Type}
    G -->|Network| H[Show Retry Option]
    G -->|Server| I[Show Error Message]
    G -->|Validation| J[Show Field-Specific Errors]
    
    C --> K[User Corrects]
    H --> L[User Retries]
    I --> M[User Tries Again]
    J --> K
    K --> A
    L --> D
    M --> A
```

## Integration Points & Accessibility

### Entry Points

1. **Primary Navigation**
   - "Help & Support" menu item in user dropdown
   - "Contact Us" link in footer

2. **Contextual Access**
   - Error boundary fallback screens
   - 404 and error pages
   - Settings page help section

3. **Floating Widget**
   - Always visible in bottom-right corner
   - Keyboard accessible (Tab + Enter)
   - Announced by screen readers

4. **Chat Interface Integration**
   - Quick action in chat sidebar
   - Escalation option from AI chat

### Responsive Design

**Mobile (< 768px)**:
- Full-screen dialog on mobile
- Stacked form fields
- Touch-friendly button sizes (44px min)
- Simplified floating widget

**Tablet (768px - 1024px)**:
- Modal dialog with responsive padding
- Two-column layout for some fields
- Larger floating widget

**Desktop (> 1024px)**:
- Optimized modal sizing
- Side-by-side field layouts where appropriate
- Full-featured floating widget with hover states

## State Management & Data Flow

### Form State Management

```mermaid
graph TB
    A[Form State] --> B[Field Values]
    A --> C[Validation State]
    A --> D[Submission State]
    
    B --> E[Email]
    B --> F[Subject]
    B --> G[Category]
    B --> H[Priority]
    B --> I[Message]
    B --> J[Attachments]
    
    C --> K[Field Errors]
    C --> L[Form Valid]
    
    D --> M[Idle]
    D --> N[Submitting]
    D --> O[Success]
    D --> P[Error]
```

### Context and Providers

- **AuthContext**: Auto-fill user email if authenticated
- **AlertContext**: Show success/error notifications
- **ComponentContext**: Track widget state across app

### Local Storage

- **Draft Persistence**: Save form data to localStorage
- **Widget State**: Remember collapsed/expanded preference
- **Recent Categories**: Cache frequently used categories

## Testing Strategy

### Unit Testing
- Form validation logic
- API integration functions
- Component rendering states
- Accessibility features

### Integration Testing
- Form submission flow
- Error handling scenarios
- Authentication integration
- File upload functionality

### E2E Testing
- Complete user workflows
- Cross-browser compatibility
- Mobile responsiveness
- Accessibility compliance

### Performance Testing
- Form load times
- File upload performance
- Animation smoothness
- Memory usage monitoring

## Performance Considerations

### Optimization Strategies

1. **Code Splitting**: Lazy load contact form components
2. **Caching**: Cache form schema and validation rules
3. **Debouncing**: Debounce form validation
4. **File Handling**: Progressive upload with progress indicators
5. **Bundle Size**: Tree-shake unused Resend features

### Loading States

- **Skeleton Loading**: Show form skeleton while loading
- **Progressive Enhancement**: Show basic form, enhance with features
- **Submission States**: Clear loading indicators during submission
- **File Upload**: Progress bars for file attachments

### Error Recovery

- **Retry Logic**: Automatic retry for network failures
- **Draft Recovery**: Restore form data after page refresh
- **Offline Support**: Queue submissions when offline
- **Graceful Degradation**: Fallback to basic form if JS fails