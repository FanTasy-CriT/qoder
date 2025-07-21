/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { useLoaderData } from "react-router";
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

export const Chat = () => {
  const { accountId, sessionId } = useLoaderData() as Awaited<
    ReturnType<ReturnType<typeof loader>>
  >;
  const queryClient = useQueryClient();
  const { onClearContainer } = useComponent();
  const [newUserMessage, setNewUserMessage] = useState<string | null>(null);
  const [newUserFiles, setNewUserFiles] = useState<File[] | null>(null);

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
      ["messages", { account_id: accountId, session_id: sessionId }],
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
    <WebSocketProvider sessionId={sessionId}>
      <div className="flex flex-col h-[85vh] max-h-[95vh] overflow-hidden">
        <div className="flex-1 overflow-auto">
          <div
            className={`max-w-4xl mx-auto px-3 ${expanded ? "h-[90vh]" : ""}`}
          >
            {/* Render past messages */}
            <ChatHistory accountId={accountId} sessionId={sessionId} />
            {/* Render streaming response */}
            <ResponseStreamV2
              accountId={accountId}
              sessionId={sessionId}
              // flush={flush}
              // currentKeyRef={currentKeyRef}
              // handlePushMessageToBatch={handlePushMessageToBatch}
            />
          </div>
        </div>

        <div className="flex-none sticky bottom-0 text-center">
          <div className="max-w-4xl mx-auto mt-5 px-3">
            <ChatInput
              onSendMessage={handleSendMessage}
              sessionId={sessionId}
              accountId={accountId}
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
