# Edit Last User Message Functionality Design

## Overview

This document outlines the design for implementing functionality to allow users to edit their last message sent to the AI assistant. When a message is edited, the system will:

1. Update the message in both the database and the interface
2. Delete the old assistant response
3. Reuse the existing "loading message" UI
4. Generate and display a new assistant response

## Architecture

The implementation will follow a full-stack approach with the following components:

### Frontend Components
- **EditableMessage Component**: A new component that wraps chat bubbles to provide editing functionality
- **useMessageEdit Hook**: A custom hook to handle the message editing logic and API calls
- **Message Edit WebSocket Handler**: Extension to existing WebSocket hooks to handle real-time updates during editing
- **ChatHistory Component**: Modified to conditionally render editable messages for the last user message

### Backend Components
- **Message Update Endpoint**: A new API endpoint to handle message updates
- **Message Deletion Logic**: Logic to delete subsequent messages when a message is edited
- **Session Processing**: Reuse existing session processing logic to regenerate responses
- **WebSocket Events**: New events to handle message editing flow

## Frontend Implementation

### Component Structure

```mermaid
graph TD
    A[ChatHistory] --> B[MessageComponentRender]
    B --> C{Is Last User Message?}
    C -->|Yes| D[EditableMessageWrapper]
    C -->|No| E[ChatBubble]
    D --> F[EditableMessage]
    F --> G[ChatBubble]
    F --> H[Edit Controls]
```

### EditableMessage Component

The `EditableMessage` component will:

1. Display the message content in a read-only state initially
2. Show an edit button on hover for the last user message
3. Switch to an editable state when the edit button is clicked
4. Provide save/cancel functionality

#### Props
```typescript
type EditableMessageProps = {
  message: Message;
  isLastMessage: boolean;
  onSave: (updatedContent: string) => Promise<void>;
  onCancel: () => void;
  isEditing: boolean;
  setIsEditing: (editing: boolean) => void;
};
```

### Custom Hook: useMessageEdit

This hook will encapsulate the logic for handling message editing:

1. **API Integration**: Handle the API call to update the message
2. **WebSocket Integration**: Listen for real-time updates during the regeneration process
3. **State Management**: Manage the editing state and loading states
4. **Cache Invalidation**: Ensure UI updates properly after edits

#### Key Functions
```typescript
const useMessageEdit = (sessionId: string, accountId: string, organizationId: string) => {
  const editMessage = async (messageId: string, content: string) => {
    // API call to edit message
  };
  
  const handleEditSuccess = () => {
    // Invalidate caches and refetch messages
  };
  
  return { editMessage, isEditing, isLoading };
};
```

### WebSocket Integration

The existing `useWebSocketConnection` hook will be extended to handle message editing events:

1. **message_edited**: Event triggered when a message is successfully edited
2. **processing_session**: Reused to show loading state during regeneration
3. **agent_response**: Reused to stream the new assistant response

## Backend Implementation

### API Endpoint

A new PATCH endpoint will be added to handle message updates:

```
PATCH /api/v1/messages/{message_id}
```

#### Request Body
```json
{
  "content": "Updated message content"
}
```

#### Response
```json
{
  "message": "Message updated successfully",
  "deleted_response_id": "id_of_deleted_assistant_response"
}
```

### Message Update Logic

When a message is edited:

1. **Validation**: Verify the message belongs to the user and is the last message in the session
2. **Update**: Modify the message content in the database
3. **Cascade Delete**: Delete all subsequent messages in the conversation
4. **Regeneration Trigger**: Trigger the session processing task to generate a new response

### WebSocket Events

#### message_edited
```json
{
  "event": "message_edited",
  "data": {
    "message_id": "edited_message_id",
    "content": "new_content",
    "session_id": "session_id"
  }
}
```

#### processing_session
Reused from existing implementation to show loading state

#### agent_response
Reused from existing implementation to stream new assistant response

## Data Flow

### Edit Flow Sequence

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    participant WS as WebSocket
    
    U->>FE: Click edit button
    FE->>FE: Switch to edit mode
    U->>FE: Modify content and save
    FE->>BE: PATCH /messages/{id}
    BE->>DB: Update message content
    BE->>DB: Delete subsequent messages
    BE->>WS: Broadcast message_edited event
    FE->>FE: Show loading UI
    BE->>BE: Trigger process_session task
    BE->>WS: Send processing_session event
    BE->>WS: Stream agent_response events
    WS->>FE: Real-time updates
    FE->>FE: Update UI with new response
```

## UI/UX Design

### Edit Controls
- Edit button appears on hover for the last user message only
- Edit button uses the existing design system components
- Edit interface includes:
  - Textarea for content editing with auto-resize
  - Save button (Ctrl+Enter shortcut)
  - Cancel button (Esc shortcut)

### Loading States
- Reuse existing `ChatLoading` component with three-dot animation
- Show "Processing your request..." text during regeneration
- Maintain consistency with existing loading UI patterns

### Error Handling
- Display user-friendly error messages for:
  - Permission errors (editing non-last messages)
  - Network errors
  - Validation errors
- Provide clear feedback when edits are not allowed

## Testing Strategy

### Unit Tests
1. **EditableMessage Component**
   - Renders correctly in read-only mode
   - Switches to edit mode when edit button is clicked
   - Saves content correctly
   - Cancels editing properly

2. **useMessageEdit Hook**
   - Makes correct API calls
   - Handles loading states
   - Manages error states properly

3. **Backend Message Update**
   - Validates message ownership
   - Updates message content correctly
   - Deletes subsequent messages
   - Triggers regeneration properly

### Integration Tests
1. **Full Edit Flow**
   - User edits last message
   - Message updates in database
   - Old response is deleted
   - New response is generated and displayed

2. **WebSocket Integration**
   - Events are broadcast correctly
   - Frontend receives and processes events
   - UI updates in real-time

## Security Considerations

1. **Message Ownership Validation**: Ensure users can only edit their own messages
2. **Session Context Validation**: Verify messages belong to the correct session
3. **Rate Limiting**: Implement rate limiting to prevent abuse
4. **Input Sanitization**: Sanitize user input to prevent XSS attacks

## Performance Considerations

1. **Cache Invalidation**: Properly invalidate caches to ensure data consistency
2. **Database Queries**: Optimize database queries for message updates and deletions
3. **WebSocket Broadcasting**: Efficiently broadcast events to relevant clients only
4. **Loading States**: Provide immediate feedback to improve perceived performanceThis hook will encapsulate the logic for handling message editing:

1. **API Integration**: Handle the API call to update the message
2. **WebSocket Integration**: Listen for real-time updates during the regeneration process
3. **State Management**: Manage the editing state and loading states
4. **Cache Invalidation**: Ensure UI updates properly after edits

#### Key Functions
```typescript
const useMessageEdit = (sessionId: string, accountId: string, organizationId: string) => {
  const editMessage = async (messageId: string, content: string) => {
    // API call to edit message
  };
  
  const handleEditSuccess = () => {
    // Invalidate caches and refetch messages
  };
  
  return { editMessage, isEditing, isLoading };
};
```

### WebSocket Integration

The existing `useWebSocketConnection` hook will be extended to handle message editing events:

1. **message_edited**: Event triggered when a message is successfully edited
2. **processing_session**: Reused to show loading state during regeneration
3. **agent_response**: Reused to stream the new assistant response

## Backend Implementation

### API Endpoint

A new PATCH endpoint will be added to handle message updates:

```
PATCH /api/v1/messages/{message_id}
```

#### Request Body
```json
{
  "content": "Updated message content"
}
```

#### Response
```json
{
  "message": "Message updated successfully",
  "deleted_response_id": "id_of_deleted_assistant_response"
}
```

### Message Update Logic

When a message is edited:

1. **Validation**: Verify the message belongs to the user and is the last message in the session
2. **Update**: Modify the message content in the database
3. **Cascade Delete**: Delete all subsequent messages in the conversation
4. **Regeneration Trigger**: Trigger the session processing task to generate a new response

### WebSocket Events

#### message_edited
```json
{
  "event": "message_edited",
  "data": {
    "message_id": "edited_message_id",
    "content": "new_content",
    "session_id": "session_id"
  }
}
```

#### processing_session
Reused from existing implementation to show loading state

#### agent_response
Reused from existing implementation to stream new assistant response

## Data Flow

### Edit Flow Sequence

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    participant WS as WebSocket
    
    U->>FE: Click edit button
    FE->>FE: Switch to edit mode
    U->>FE: Modify content and save
    FE->>BE: PATCH /messages/{id}
    BE->>DB: Update message content
    BE->>DB: Delete subsequent messages
    BE->>WS: Broadcast message_edited event
    FE->>FE: Show loading UI
    BE->>BE: Trigger process_session task
    BE->>WS: Send processing_session event
    BE->>WS: Stream agent_response events
    WS->>FE: Real-time updates
    FE->>FE: Update UI with new response
```

## UI/UX Design

### Edit Controls
- Edit button appears on hover for the last user message only
- Edit button uses the existing design system components
- Edit interface includes:
  - Textarea for content editing with auto-resize
  - Save button (Ctrl+Enter shortcut)
  - Cancel button (Esc shortcut)

### Loading States
- Reuse existing `ChatLoading` component with three-dot animation
- Show "Processing your request..." text during regeneration
- Maintain consistency with existing loading UI patterns

### Error Handling
- Display user-friendly error messages for:
  - Permission errors (editing non-last messages)
  - Network errors
  - Validation errors
- Provide clear feedback when edits are not allowed

## Testing Strategy

### Unit Tests
1. **EditableMessage Component**
   - Renders correctly in read-only mode
   - Switches to edit mode when edit button is clicked
   - Saves content correctly
   - Cancels editing properly

2. **useMessageEdit Hook**
   - Makes correct API calls
   - Handles loading states
   - Manages error states properly

3. **Backend Message Update**
   - Validates message ownership
   - Updates message content correctly
   - Deletes subsequent messages
   - Triggers regeneration properly

### Integration Tests
1. **Full Edit Flow**
   - User edits last message
   - Message updates in database
   - Old response is deleted
   - New response is generated and displayed

2. **WebSocket Integration**
   - Events are broadcast correctly
   - Frontend receives and processes events
   - UI updates in real-time

## Security Considerations

1. **Message Ownership Validation**: Ensure users can only edit their own messages
2. **Session Context Validation**: Verify messages belong to the correct session
3. **Rate Limiting**: Implement rate limiting to prevent abuse
4. **Input Sanitization**: Sanitize user input to prevent XSS attacks

## Performance Considerations

1. **Cache Invalidation**: Properly invalidate caches to ensure data consistency
2. **Database Queries**: Optimize database queries for message updates and deletions
3. **WebSocket Broadcasting**: Efficiently broadcast events to relevant clients only
4. **Loading States**: Provide immediate feedback to improve perceived performance

















































































































































































































































