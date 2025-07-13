/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import {
  ChatInput,
  type ChatInputType,
} from "@/features/chat/components/chat-input";
import { ResponseStream } from "@/features/chat/components/response-stream";
import type { Message } from "@/types/models";

import { buildMessageSchema } from "@/utils/build-message-schema";
import { useComponent } from "@/hooks/use-component";
import { WebSocketProvider } from "@/providers/web-sockets";
import { ChatHistory } from "@/features/chat/components/chat-history";
import { useAuth } from "@/hooks/use-auth";

export const GenChat = () => {
  const { sessionId, accountId } = useAuth();

  const [newUserMessage, setNewUserMessage] = useState<string | null>(null);
  const { onClearContainer } = useComponent();
  const queryClient = useQueryClient();

  const handleSendMessage = (input: ChatInputType) => {
    const message = input.content.trim();
    if (!message) return;
    setNewUserMessage(message);
  };

  useEffect(() => {
    if (!newUserMessage) return;

    queryClient.setQueryData<Message[]>(
      ["messages", { account_id: accountId, session_id: sessionId }],
      (old = []) => [
        ...old,
        buildMessageSchema({ isUser: true, message: newUserMessage }),
      ]
    );
  }, [newUserMessage]);

  // clear container when sessionId changes
  useEffect(() => {
    onClearContainer();
  }, [sessionId]);

  if (!accountId) return;
  if (!sessionId) return;

  return (
    <WebSocketProvider sessionId={sessionId}>
      <div className="flex flex-col h-full">
        <div className="flex-1 overflow-auto px-4 py-6 transition-all duration-300 ease-in-out">
          <div className="max-w-4xl mx-auto space-y-4">
            {/* Render past messages */}
            <ChatHistory accountId={accountId} sessionId={sessionId} />
            {/* Render streaming response */}
            <ResponseStream accountId={accountId} sessionId={sessionId} />
          </div>
        </div>

        <div className="sticky bottom-0 bg-white px-4 py-6">
          <div className="max-w-4xl mx-auto">
            <ChatInput
              onSendMessage={handleSendMessage}
              sessionId={sessionId}
              accountId={accountId}
            />
          </div>
        </div>
      </div>
    </WebSocketProvider>
  );
};

export const Chat = () => {
  const { sessionId, accountId } = useAuth();

  if (!sessionId || !accountId) return;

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
  };

  useEffect(() => {
    if (!newUserMessage) return;

    queryClient.setQueryData<Message[]>(
      ["messages", { account_id: accountId, session_id: sessionId }],
      (old = []) => [
        ...old,
        buildMessageSchema({
          isUser: true,
          message: newUserMessage,
          newAttachments: newUserFiles,
        }),
      ]
    );
  }, [newUserMessage]);

  // clear container when sessionId changes
  useEffect(() => {
    onClearContainer();
  }, [sessionId]);

  return (
    <WebSocketProvider sessionId={sessionId}>
      <div className="flex-1 min-h-0 overflow-auto px-4 transition-all duration-300 ease-in-out">
        <div className="max-w-4xl mx-auto space-y-4">
          {/* Render past messages */}
          <ChatHistory accountId={accountId} sessionId={sessionId} />
          {/* Render streaming response */}
          <ResponseStream accountId={accountId} sessionId={sessionId} />
        </div>
      </div>

      <div className="sticky bottom-0 bg-white px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <ChatInput
            onSendMessage={handleSendMessage}
            sessionId={sessionId}
            accountId={accountId}
          />
        </div>
      </div>
    </WebSocketProvider>
  );
};
