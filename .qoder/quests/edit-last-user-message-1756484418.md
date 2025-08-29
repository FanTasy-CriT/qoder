# Message Editing Functionality Design

## Overview

This document outlines the design for implementing functionality to allow editing the last user message sent to the AI assistant. When a message is edited:

1. Update the message in both the database and the interface
2. Delete the old assistant response
3. Reuse the existing "loading message" UI
4. Once the new response is received, update it in the database and display it in the interface

The implementation will follow existing design patterns and reuse as much existing code as possible.

## Architecture

### Frontend Architecture

The frontend follows a component-based architecture with React and TypeScript. Key components involved in message editing include:

- `ChatBubble`: Displays messages and provides edit functionality
- `MessageEditor`: Provides UI for editing message content
- `useUpdateMessage`: Custom hook for updating messages via API
- `ResponseStreamV2`: Handles streaming responses from the assistant
- `ChatLoading`: Reusable loading component for displaying loading states

### Backend Architecture

The backend follows a layered architecture with FastAPI:

- API endpoints for message operations
- Message model using Beanie ODM for MongoDB
- Worker tasks for processing sessions and generating responses
- WebSocket communication for real-time updates

## Component Design

### 1. Message Editor Component

The existing `MessageEditor` component will be used for editing messages. It provides:
- Textarea for editing content
- Save/Cancel buttons
- Keyboard shortcuts (Ctrl+Enter to save, Esc to cancel)
- Auto-resizing textarea

### 2. Chat Bubble Component

The `ChatBubble` component will be enhanced to:
- Show edit button only for the last user message
- Trigger edit mode on button click
- Pass edited content to update handler

### 3. Loading Component

The existing `ChatLoading` component will be reused for displaying the loading state when regenerating the assistant response.

## API Design

### Frontend API Integration

#### Update Message Hook

A new hook `useUpdateMessage` will be enhanced to:
- Send PATCH request to update message content
- Delete subsequent messages
- Trigger regeneration of assistant response
- Handle loading states
- Manage cache invalidation

#### WebSocket Integration

The existing WebSocket hooks will be used to:
- Listen for processing events
- Handle streaming response from regenerated assistant message
- Update UI in real-time

### Backend API Endpoint

A new PATCH endpoint will be added to `/api/v1/message/{message_id}`:
- Validate message ownership
- Update message content in database
- Delete subsequent messages
- Trigger regeneration of assistant response
- Return success response with deleted response ID

## Data Flow

### 1. Edit Message Flow

```mermaid
sequenceDiagram
    participant U as User
    participant CB as ChatBubble
    participant ME as MessageEditor
    participant API as UpdateMessageAPI
    participant DB as Database
    participant W as Worker
    participant WS as WebSocket
    participant RS as ResponseStream

    U->>CB: Clicks edit button
    CB->>ME: Opens editor with current content
    U->>ME: Edits content and saves
    ME->>API: PATCH /message/{id} with new content
    API->>DB: Updates message content
    API->>DB: Deletes subsequent messages
    API->>W: Triggers process_session
    API-->>ME: Returns success
    ME-->>CB: Closes editor
    W->>WS: Sends processing_session event
    RS->>WS: Listens for processing events
    RS->>RS: Shows loading UI
    W->>W: Generates new assistant response
    W->>WS: Streams response tokens
    RS->>WS: Receives tokens
    RS->>RS: Updates UI with streamed content
    W->>DB: Saves new assistant message
    W->>WS: Sends done event
    RS->>RS: Finalizes UI update
```

### 2. Data Models

#### Message Model (Backend)

The existing `Message` model will be used with the following fields:
- `id`: Unique identifier
- `input`: Input content (for user messages)
- `output`: Output content (for assistant messages)
- `sender`: Sender type (user/assistant)
- `session_id`: Session identifier
- `created_at`: Timestamp

#### Update Message Request

```typescript
interface UpdateMessageRequest {
  content: string;
}
```

#### Update Message Response

```typescript
interface UpdateMessageResponse {
  message: string;
  deleted_response_id: string | null;
}
```

## Business Logic

### Frontend Logic

1. **Edit Trigger**: Edit button appears only on hover for the last user message
2. **Content Update**: When user saves edited content:
   - Call update message API
   - Show loading state
   - Wait for regenerated response
3. **UI Updates**:
   - Immediately update edited message in UI
   - Remove subsequent messages
   - Show loading indicator for new response
   - Display streamed response as it arrives

### Backend Logic

1. **Message Validation**:
   - Verify message exists
   - Verify user owns the message
   - Verify message is the last in session
2. **Message Update**:
   - Update message content in database
   - Delete all subsequent messages in session
3. **Response Regeneration**:
   - Trigger session processing worker
   - Stream new response via WebSocket

## WebSocket Event Handling

### Events

1. `processing_session`: Indicates assistant is processing the request
2. `agent_response`: Contains streamed response tokens and final message
3. `done`: Indicates completion of response generation

### Event Flow for Message Editing

```mermaid
sequenceDiagram
    participant Client
    participant Server
    participant Worker

    Client->>Server: PATCH /message/{id}
    Server->>Server: Update message
    Server->>Server: Delete subsequent messages
    Server->>Worker: Trigger process_session
    Server-->>Client: HTTP response
    Worker->>Server: Begin processing
    Server->>Client: processing_session event
    Worker->>Worker: Generate response
    Worker->>Server: Stream tokens
    Server->>Client: agent_response events (tokens)
    Worker->>Server: Save response
    Server->>Client: done event
```

## Error Handling

### Frontend Error Handling

1. **Network Errors**: Display error message to user
2. **Validation Errors**: Show appropriate error messages
3. **WebSocket Disconnection**: Attempt reconnection and show status

### Backend Error Handling

1. **Message Not Found**: Return 404 error
2. **Permission Denied**: Return 403 error
3. **Processing Errors**: Log error and send error event via WebSocket

## Testing

### Frontend Testing

1. **Unit Tests**:
   - MessageEditor component functionality
   - Update message hook behavior
   - WebSocket event handling

2. **Integration Tests**:
   - End-to-end message editing flow
   - Loading state transitions
   - Error scenarios

### Backend Testing

1. **Unit Tests**:
   - Message update endpoint validation
   - Message deletion logic
   - Session processing trigger

2. **Integration Tests**:
   - Complete message editing flow
   - WebSocket event broadcasting
   - Database consistency

## Implementation Plan

### Phase 1: Backend Implementation

1. Add PATCH endpoint for message updates
2. Implement message validation logic
3. Add message deletion functionality
4. Trigger session processing for regeneration

### Phase 2: Frontend Implementation

1. Enhance ChatBubble component to show edit button for last user message
2. Implement update message hook
3. Integrate loading state during regeneration
4. Handle WebSocket events for streaming response

### Phase 3: Testing and Refinement

1. Unit testing for all components
2. Integration testing for complete flow
3. UI/UX refinement based on testing feedback
</parameter_content>