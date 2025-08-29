# Edit Last User Message Feature Design

## Overview

This document outlines the design for implementing functionality to allow users to edit their last message sent to the AI assistant. When a message is edited:

1. The message is updated in both the database and the interface
2. The old assistant response is deleted
3. The existing "loading message" UI is reused during regeneration
4. Once the new response is received, it is updated in the database and displayed in the interface

The implementation follows existing code patterns and reuses components where possible.

## Architecture

### Frontend Architecture

The frontend follows a feature-based architecture with dedicated directories for API hooks, components, and state management. The chat feature is organized under `frontend/src/features/chat/`.

### Backend Architecture

The backend follows a well-organized, layered structure with:
- Dedicated directories for API endpoints (versioned)
- Core configuration
- Database models (Beanie documents)
- Request/response schemas (Pydantic)
- Business logic services
- Utility functions
- Background task workers

## Component Design

### 1. Message Editing UI Component

A new component will be created to handle the editing of user messages. This component will:

1. Display an edit button on hover for the last user message
2. Show an inline editing interface with a textarea
3. Provide save/cancel buttons
4. Support keyboard shortcuts (Ctrl+Enter to save, Esc to cancel)

### 2. Message Component Modification

The existing `ChatBubble` component will be modified to:
1. Show edit controls on hover for the last user message
2. Switch to edit mode when the edit button is clicked
3. Handle saving and canceling edits

### 3. API Integration

A new React Query hook will be created to handle the message update API call:
1. PATCH request to `/api/v1/messages/{message_id}`
2. Handle success/error responses
3. Invalidate and refetch queries after successful update

### 4. WebSocket Integration

The existing WebSocket infrastructure will be leveraged:
1. Use `useSessionWebSocket` hook for real-time updates
2. Handle `processing_session` events to show loading state
3. Handle `agent_response` events for streaming the new response

## Data Flow

### Edit Message Flow

```mermaid
sequenceDiagram
    participant User
    participant ChatBubble
    participant APIHook
    participant Backend
    participant WebSocket
    participant Database

    User->>ChatBubble: Click edit button
    ChatBubble->>ChatBubble: Switch to edit mode
    User->>ChatBubble: Edit content and save
    ChatBubble->>APIHook: Call updateMessage mutation
    APIHook->>Backend: PATCH /api/v1/messages/{message_id}
    Backend->>Database: Update message content
    Backend->>Database: Delete subsequent messages
    Backend->>Backend: Enqueue process_session task
    Backend-->>APIHook: Return success
    APIHook->>ChatBubble: Invalidate queries
    Backend->>WebSocket: Send processing_session event
    WebSocket->>ChatBubble: Show loading indicator
    Backend->>WebSocket: Send agent_response events (streaming)
    WebSocket->>ChatBubble: Update with new response
```

### Backend Message Update Process

1. Validate that the message belongs to the user and is a user message
2. Verify that the message is the last message in the session
3. Update the message content in the database
4. Delete all subsequent messages (assistant responses)
5. Enqueue a `process_session` task to generate a new response
6. Return success response with deleted response ID

## API Endpoints

### Update Message

- **Endpoint**: `PATCH /api/v1/messages/{message_id}`
- **Description**: Update a message content (only allows editing the last user message in a session)
- **Request Body**: 
  ```json
  {
    "content": "string"
  }
  ```
- **Response**:
  ```json
  {
    "message": "Message updated successfully",
    "deleted_response_id": "string"
  }
  ```
- **Error Responses**:
  - 403: User not authorized to edit this message
  - 404: Message could not be found

## State Management

### Frontend State

The implementation will use React Query for server state management:
1. Query invalidation after message update
2. Optimistic updates for immediate UI feedback
3. Error handling and retry mechanisms

### Component State

Each message component will manage its own editing state:
1. `isEditing` - Boolean flag for edit mode
2. `editedContent` - Temporary storage for edited content
3. `originalContent` - Backup of original content for cancel operation

## UI/UX Design

### Edit Controls

Edit controls will be displayed on hover for the last user message:
1. Edit button with pencil icon
2. Positioned using flexbox (not absolute positioning)
3. Only visible for the latest user message in the session

### Editing Interface

When in edit mode:
1. Message content is displayed in a textarea
2. Auto-resizing textarea based on content
3. Save and cancel buttons
4. Keyboard shortcuts:
   - Ctrl+Enter to save
   - Esc to cancel

### Loading State

During response regeneration:
1. Reuse existing `ChatLoading` component
2. Show loading dots with "Processing your request..." text
3. Same three-dot animation pattern used throughout the application

## Error Handling

### Frontend Error Handling

1. Handle "Message not found" errors with visual feedback
2. Handle permission errors (only last message can be edited)
3. Show user-friendly error messages
4. Provide tooltips for edit restrictions

### Backend Error Handling

1. Validate message ownership
2. Verify message is the last in session
3. Log errors with contextual information
4. Return appropriate HTTP status codes

## Testing Strategy

### Unit Tests

1. Test message editing component behavior
2. Test API hook functionality
3. Test WebSocket event handling
4. Test error scenarios

### Integration Tests

1. Test complete edit flow from UI to database
2. Test WebSocket communication during regeneration
3. Test query invalidation and refetching

## Implementation Plan

### Phase 1: Backend Implementation

1. Verify existing message update endpoint functionality
2. Ensure proper validation and error handling
3. Test enqueueing process_session task

### Phase 2: Frontend Implementation

1. Create message editing React Query hook
2. Modify ChatBubble component to support editing
3. Implement edit controls and UI
4. Integrate with WebSocket for response streaming

### Phase 3: Testing and Refinement

1. Unit test all new components and hooks
2. Integration test the complete flow
3. UI/UX refinement based on feedback
4. Performance optimization

## Dependencies

### Frontend Dependencies

1. React Query for API integration
2. Existing WebSocket infrastructure
3. React Hook Form for form handling (if needed)
4. Existing UI components (ChatBubble, ChatLoading, etc.)

### Backend Dependencies

1. FastAPI for API endpoints
2. Beanie ODM for MongoDB operations
3. ARQ for background task processing
4. Redis for WebSocket communication

## Performance Considerations

1. Optimize database queries for message updates
2. Efficient WebSocket event handling
3. Proper query invalidation to avoid unnecessary refetching
4. Memoization of expensive operations