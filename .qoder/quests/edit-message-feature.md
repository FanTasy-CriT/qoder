# Message Editing Feature Design

## Overview

This document outlines the design for implementing a message editing feature that allows users to edit their last message sent to the assistant. The feature will enable users to click an edit icon under a message, open an editor, and save the changes which will update the old message and generate a new assistant response.

## Architecture

The message editing feature will follow a client-server architecture with the following components:

1. **Frontend Components**:
   - Edit icon/button for user messages
   - Message editor component (textarea with save/cancel)
   - Integration with existing `handleSendMessage` function
   - Reuse of existing loading interface

2. **Backend Components**:
   - Message update endpoint
   - Message regeneration logic
   - WebSocket event handling

3. **Data Flow**:
   - User clicks edit icon on last message
   - Message content loads into editor
   - User saves edited content
   - Frontend sends update request to backend
   - Backend updates message and triggers regeneration
   - New assistant response is streamed via WebSocket

## Frontend Implementation

### Component Structure

```
MessageComponentRender
├── ChatBubble (existing)
└── EditIcon (new)
    └── MessageEditor (new)
```

### Key Components

1. **Edit Icon**:
   - Appears only on the last user message
   - Visible on hover
   - Opens message editor when clicked

2. **Message Editor**:
   - Textarea pre-filled with current message content
   - Save button (triggers `handleSendMessage`)
   - Cancel button (closes editor)
   - Keyboard shortcuts:
     - Ctrl+Enter to save
     - Esc to cancel

3. **Integration Points**:
   - Reuse existing `ChatInput.handleSendMessage` function
   - Use existing loading interface for consistency
   - Only allow editing of last user message in session

### Implementation Details

1. **Message Component Modification**:
   - Add edit icon to user messages in `MessageComponentRender`
   - Show edit icon only for last message (determined by position in message list)
   - Implement hover visibility for edit icon

2. **Editing Workflow**:
   - Clicking edit icon replaces message bubble with editor
   - Editor contains:
     - Textarea with current message content
     - Save button (calls modified `handleSendMessage`)
     - Cancel button (reverts to message bubble)
   - On save:
     - Call backend API to update message
     - Delete subsequent messages
     - Trigger assistant response regeneration
     - Use same WebSocket flow as new messages

3. **Loading State**:
   - Reuse existing loading interface
   - Show "Processing your request..." during regeneration
   - Maintain consistency with new message flow

## Backend Implementation

### API Endpoints

1. **Update Message Endpoint**:
   ```
   PUT /api/v1/messages/{message_id}
   ```
   - Updates message content
   - Validates user ownership
   - Triggers regeneration of assistant response

2. **Message Deletion**:
   - Delete all messages after the edited message
   - Maintain session consistency

### Business Logic

1. **Message Update**:
   - Validate message belongs to user
   - Update message content in database
   - Preserve message metadata (timestamps, IDs, etc.)

2. **Response Regeneration**:
   - Delete all messages after edited message
   - Trigger `process_session` with updated context
   - Stream response via WebSocket using existing patterns

3. **Validation**:
   - Only allow editing of last user message
   - Verify message ownership
   - Prevent editing of assistant messages

### WebSocket Integration

1. **Event Flow**:
   - `processing_session` event when regeneration starts
   - `agent_response` events for streaming response
   - Consistent with existing new message flow

2. **Real-time Updates**:
   - Broadcast updates to all connected clients
   - Maintain session consistency across clients

## Data Models

### Message Model (Existing)
```python
class Message(Document):
    id: str
    output: dict | None
    input: InputMessageSchema | None
    sender: SenderType  # "user" or "assistant"
    attachments: list[AttachmentMetadata]
    created_at: dt.datetime
    # Relations
    user_id: str
    organization_id: str
    session_id: str
    assistant_id: str
    account_id: str
```

### Update Schema (New)
```python
class MessageUpdate(BaseModel):
    content: str
```

## Security Considerations

1. **Authorization**:
   - Validate message ownership before allowing edits
   - Check user permissions for session/account

2. **Data Integrity**:
   - Preserve message history integrity
   - Prevent unauthorized message modifications

3. **Rate Limiting**:
   - Implement rate limiting to prevent abuse

## Error Handling

1. **Frontend**:
   - Display user-friendly error messages
   - Handle "Message not found" scenarios
   - Provide feedback for permission errors

2. **Backend**:
   - Validate message ownership
   - Handle database update failures
   - Return appropriate HTTP status codes

## Testing

### Frontend Tests
1. **Component Tests**:
   - Edit icon visibility logic
   - Message editor functionality
   - Save/cancel workflows

2. **Integration Tests**:
   - Edit flow with API calls
   - Loading state transitions
   - Error handling

### Backend Tests
1. **Unit Tests**:
   - Message update validation
   - Ownership verification
   - Regeneration triggering

2. **Integration Tests**:
   - End-to-end edit flow
   - WebSocket event broadcasting
   - Database consistency

## Performance Considerations

1. **Caching**:
   - Invalidate message cache after edits
   - Ensure clients receive updated data

2. **Database**:
   - Efficient message querying
   - Optimized update operations

3. **Network**:
   - Minimize WebSocket traffic
   - Efficient event broadcasting