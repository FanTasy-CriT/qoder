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

import type { Message } from "@/types/models";

import {
  buildMessageSchema,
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

  // i think this needs to be removed
  // const [showTools, setShowTools] = useState<boolean>(false);

  // const handleSetShowTools = (value: boolean) => {
  //   setShowTools(value);
  // };

  // const [newMessages, setNewMessages] = useState<{
  //   toolCalls: (Message & { id: string })[];
  //   messages: (Message & { id: string })[];
  // }>({
  //   toolCalls: [],
  //   messages: [],
  // });

  // const handleBuildMessage = (
  //   type: "message" | "tool_call",
  //   data: BuildMessageSchema
  // ) => {
  //   setNewMessages((prev) => ({
  //     messages:
  //       type === "message"
  //         ? [
  //             ...prev.messages,
  //             buildMessageSchema({
  //               ...data,
  //             }),
  //           ]
  //         : prev.messages,
  //     toolCalls:
  //       type === "tool_call"
  //         ? [
  //             ...prev.toolCalls,
  //             buildMessageSchema({
  //               ...data,
  //             }),
  //           ]
  //         : prev.toolCalls,
  //   }));
  // };
  // up to here

  // type StreamingMessage = ReturnType<typeof buildMessageSchemaFromEvent>;
  // const batchRef = useRef<StreamingMessage[]>([]);
  // const currentKeyRef = useRef<"FUNCTION" | "TOKEN" | "MESSAGE" | null>(null);

  // const flush = (newMessage?: StreamingMessage) => {
  //   const batch = batchRef.current;
  //   if (batch.length) {
  //     if (batchRef.current === undefined) return;
  //     queryClient.setQueryData<StreamingMessage[]>(
  //       ["messages", { account_id: accountId, session_id: sessionId }],
  //       (old = []) => [...old, ...batchRef.current, newMessage]
  //     );
  //     batchRef.current = [];
  //     currentKeyRef.current = null;
  //   }
  // };

  // const handlePushMessageToBatch = (message: StreamingMessage) => {
  //   batchRef.current.push(message);
  // };

  useEffect(() => {
    if (!newUserMessage) return;

    // setShowTools(false);

    // flush(
    //   buildMessageSchemaFromEvent({
    //     isUser: true,
    //     attachments: newUserFiles,
    //     content: newUserMessage,
    //   })
    // );

    queryClient.setQueryData<Message[]>(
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
        // ...newMessages.toolCalls,
        // ...newMessages.messages,
        buildMessageSchema({
          isUser: true,
          message: newUserMessage,
          newAttachments: newUserFiles,
        }),
      ]
    );

    setNewUserMessage(null);
    // setNewMessages(() => ({
    //   toolCalls: [],
    //   messages: [],
    // }));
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
                accountId={accountId}
                sessionId={sessionId}
                organizationId={organizationId}
                handleScrollToBottom={() => {
                  messagesEndRef.current?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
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
