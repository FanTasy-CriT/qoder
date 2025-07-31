/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useRef, useState } from "react";
import { useLoaderData, useSearchParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";

import {
  ChatInput,
  type ChatInputType,
} from "@/features/chat/components/chat-input";

import { ResponseStreamV2 } from "@/features/chat/components/response-stream-v2";
import { loader } from "@/features/chat/loaders/chat-messages-loader";

import {
  buildMessageSchemaFromEvent,
  // buildMessageSchemaFromEvent,
  // type BuildMessageSchema,
} from "@/utils/build-message-schema";
import { useComponent } from "@/hooks/use-component";
import { WebSocketProvider } from "@/providers/web-sockets";
import { ChatHistory } from "@/features/chat/components/chat-history";
import { ChatBubble } from "@/features/chat/components/chat-bubble";

export const Chat = () => {
  const { accountId, sessionId, organizationId } = useLoaderData() as Awaited<
    ReturnType<ReturnType<typeof loader>>
  >;
  const [searchParams] = useSearchParams();
  const isTemporarySession =
    sessionId.startsWith("temp-") || searchParams.get("temp") === "true";

  const queryClient = useQueryClient();
  const { onClearContainer } = useComponent();
  const [newUserMessage, setNewUserMessage] = useState<string | null>(null);
  const [newUserFiles, setNewUserFiles] = useState<File[] | null>(null);
  const [showCopyTextButton, setShowCopyTextButton] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  // For temporary sessions, show fake initial message immediately
  const showFakeInitialMessage = isTemporarySession;

  const handleSendMessage = (input: ChatInputType, files?: File[]) => {
    const message = input.content.trim();
    if (!message) return;
    if (files) {
      setNewUserFiles(files);
    }
    setNewUserMessage(message);
    setExpanded(true);
  };

  type StreamingMessage = ReturnType<typeof buildMessageSchemaFromEvent>;
  const batchRef = useRef<StreamingMessage[]>([]);

  const handlePushMessageToBatch = (message: StreamingMessage) => {
    batchRef.current.push(message);
  };

  useEffect(() => {
    if (!newUserMessage) return;

    setShowCopyTextButton(false);
    // flush(
    //   buildMessageSchemaFromEvent({
    //     isUser: true,
    //     attachments: newUserFiles,
    //     content: newUserMessage,
    //   })
    // );

    queryClient.setQueryData<StreamingMessage[]>(
      [
        "organization",
        organizationId,
        "account",
        accountId,
        "session",
        sessionId,
        "messages",
      ],
      (old = []) => [
        ...old,
        ...batchRef.current,
        // ...newMessages.toolCalls,
        // ...newMessages.messages,
        buildMessageSchemaFromEvent({
          isUser: true,
          content: newUserMessage,
          attachments: newUserFiles,
        }),
      ]
    );

    setNewUserMessage(null);
    batchRef.current = [];
    onClearContainer();
    setExpanded(false);
  }, [newUserMessage]);

  const [expanded, setExpanded] = useState(false);

  // clear container when sessionId changes
  useEffect(() => {
    onClearContainer();
  }, [sessionId]);

  return (
    <WebSocketProvider>
      <div className="flex flex-col h-[85vh] max-h-[95vh] overflow-hidden">
        <div className="flex-1 overflow-auto">
          <div
            className={`max-w-4xl mx-auto px-3 ${expanded ? "h-[90vh]" : ""}`}
          >
            {/* Render past messages */}
            {!isTemporarySession && (
              <ChatHistory accountId={accountId} sessionId={sessionId} />
            )}

            {/* For temporary sessions, show fake initial message immediately */}
            {isTemporarySession && showFakeInitialMessage && (
              <div className="mb-4">
                <ChatBubble
                  content="I am ready to begin."
                  isUser={true}
                  showChatBubbleTools={false}
                />
              </div>
            )}

            {/* Render streaming response */}
            {!isTemporarySession && (
              <ResponseStreamV2
                // accountId={accountId}
                // sessionId={sessionId}
                // organizationId={organizationId}
                showCopyTextButton={showCopyTextButton}
                handleScrollToBottom={() => {
                  messagesEndRef.current?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                handleShowCopyTextButton={() => setShowCopyTextButton(true)}
                handlePushMessageToBatch={handlePushMessageToBatch}
                // flush={flush}
                // currentKeyRef={currentKeyRef}
                // handlePushMessageToBatch={handlePushMessageToBatch}
              />
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="flex-none sticky bottom-0 text-center">
          <div className="max-w-4xl mx-auto mt-5 px-3">
            <ChatInput
              onSendMessage={handleSendMessage}
              sessionId={isTemporarySession ? "temp" : sessionId}
              accountId={accountId}
              organizationId={organizationId}
            />
            <p className="text-sm text-muted-foreground mt-1">
              JourneyAI can make mistakes. Please check important information.
            </p>
          </div>
        </div>
      </div>
    </WebSocketProvider>
  );
};
