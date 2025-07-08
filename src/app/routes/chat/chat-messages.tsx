/* eslint-disable react-hooks/exhaustive-deps */
import {
  // memo,
  useRef,
  useEffect,
  useState,
} from "react";
import { useLoaderData } from "react-router";
import { useQueryClient } from "@tanstack/react-query";

import { useWebSocketConnection } from "@/hooks/use-ws";

import { ChatBubble } from "@/features/chat/components/chat-bubble";
import { useListMessages } from "@/features/chat/api/list-messages";
import {
  ChatInput,
  type ChatInputType,
} from "@/features/chat/components/chat-input";
import { loader } from "@/features/chat/loaders/chat-messages-loader";

import type {
  Message,
  MessageOutputMessageType,
  MessageOutputType,
} from "@/types/models";
import { test } from "@/utils/handleEventStream";
import { createPage } from "@/utils/dynamic-rendering/service";
import type {
  AgentResponseFunctionCallEvent,
  AgentResponseMessageOutputEvent,
  BaseEventResponse,
} from "@/types/api";
import { ToolCallIndicatorBadge } from "@/features/chat/components/tool-call-indicator-badge";
import { FunctionToolCallAccordion } from "@/features/chat/components/function-tool-call-accordion";
import { buildMessageSchema } from "@/utils/build-message-schema";
import { useComponent } from "@/hooks/use-component";
import { WebSocketProvider } from "@/providers/web-sockets";

const ChatBubbles = ({ message }: { message: Message }) => {
  const isUser = message.sender === "user"; // message can only be from user or assistant

  // Handle rendering of user message from input
  if (isUser) {
    const content = message.input?.content;
    if (!content) return null;
    return (
      <ChatBubble
        content={content}
        isUser={true}
        attachments={message.attachments}
      />
    );
  }

  // Handle rendering of assistant message from output
  if (!message.output) return null;

  if (message.output.type === "web_search_call") {
    return <ToolCallIndicatorBadge text="Searched the web" />;
  }

  if (message.output.type === "file_search_call") {
    return <ToolCallIndicatorBadge text="Searched through files" />;
  }

  if (message.output.type === "function_call") {
    const data = message.output as AgentResponseFunctionCallEvent;
    const args = JSON.parse(data.arguments) as {
      artifact_type: string;
      title: string;
      body: string;
    };
    return (
      <FunctionToolCallAccordion
        title={`${args.artifact_type} | ${args.title}`}
      >
        <p>{args.body}</p>
      </FunctionToolCallAccordion>
    );
  }
  // Skip tool calls and other non-message types for now
  // TODO: Handle tool calls and other non-message types
  if (message.output.type !== "message") {
    return null;
  }

  // Get text content from assistant message output
  const contentObj = message.output as MessageOutputMessageType;
  const content = contentObj.content.find((c) => c.type === "output_text");
  if (!content) return null;

  return (
    <ChatBubble
      content={content.text}
      isUser={false}
      attachments={message.attachments}
    />
  );
};

const ChatHistory = ({
  accountId,
  sessionId,
}: {
  accountId: string;
  sessionId: string;
}) => {
  // Fetch past messages from database

  const { data: messages } = useListMessages({
    queryParams: {
      query: {
        account_id: accountId,
        session_id: sessionId,
      },
    },
  });

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const hasInitiallyScrolled = useRef(false);

  useEffect(() => {
    hasInitiallyScrolled.current = false;
  }, [sessionId]);

  useEffect(() => {
    if (messages?.length && !hasInitiallyScrolled.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      hasInitiallyScrolled.current = true;
    }
  }, [messages]);

  return (
    <>
      {messages?.map((message, i) => (
        <ChatBubbles key={`${message.id}-${i}`} message={message} />
      ))}
      <div ref={messagesEndRef} />
    </>
  );
};

export const ResponseStream = ({
  accountId,
  sessionId,
}: {
  accountId: string;
  sessionId: string;
}) => {
  // const { accountId, sessionId } = useLoaderData() as Awaited<
  //   ReturnType<ReturnType<typeof loader>>
  // >;
  const { lastJsonMessage } = useWebSocketConnection();
  const [curEvent, setCurEvent] = useState<BaseEventResponse | null>(null);
  const queryClient = useQueryClient();
  const [newMessages, setNewMessages] = useState<{
    toolCalls: (Message & { id: string })[];
    messages: (Message & { id: string })[];
  }>({
    toolCalls: [],
    messages: [],
  });

  const {
    container,
    currentComponent,
    onCurrentComponentChange,
    onClearContainer,
  } = useComponent();

  useEffect(() => {
    const event = lastJsonMessage as BaseEventResponse;
    if (!event) return;

    // diff agent response type is also considered a different event
    if (event.event === "agent_response") {
      if (event.data.type !== curEvent?.data.type) {
        setCurEvent(event);
        if (currentComponent && currentComponent.type !== "ChatLoading") {
          container.data.items?.push(currentComponent);
        }
        // if event type is of type "message", push to newMessages list
        if (event.data.type === "message") {
          const agentResponseData =
            event.data as AgentResponseMessageOutputEvent;
          setNewMessages((prev) => ({
            messages: [
              ...prev.messages,
              buildMessageSchema({
                isUser: false,
                newAttachments: undefined,
                message: agentResponseData.content.map((d) => d.text).join(""),
              }),
            ],
            toolCalls: prev.toolCalls,
          }));
        }

        // if event type is of type "file_search_call" or "web_search_call"
        if (
          event.data.type === "file_search_call" ||
          event.data.type === "web_search_call"
        ) {
          setNewMessages((prev) => ({
            messages: prev.messages,
            toolCalls: [
              ...prev.toolCalls,
              buildMessageSchema({
                isUser: false,
                newAttachments: undefined,
                message: "",
                outputType: event.data.type as MessageOutputType,
              }),
            ],
          }));
        }

        if (event.data.type === "done") {
          queryClient.setQueryData<Message[]>(
            ["messages", { account_id: accountId, session_id: sessionId }],
            (old = []) => [
              ...old,
              ...newMessages.toolCalls,
              ...newMessages.messages,
            ]
          );
          // clear states
          setNewMessages(() => ({
            toolCalls: [],
            messages: [],
          }));
          onClearContainer();
        }
      }
    }
    if (event.event !== curEvent?.event) {
      setCurEvent(event);
      // add component to permanent component
      if (currentComponent && currentComponent.type !== "ChatLoading") {
        container.data.items?.push(currentComponent);
      }
    }
    const t = test(event, currentComponent);
    onCurrentComponentChange(t);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastJsonMessage]);

  return (
    <>
      {createPage(container)}
      {createPage(currentComponent)}
    </>
  );
};

export const Chat = () => {
  const { accountId, sessionId } = useLoaderData() as Awaited<
    ReturnType<ReturnType<typeof loader>>
  >;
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
