import React, { useEffect, useRef } from "react";
import { MessageComponentRender } from "@/utils/message-component-render";

import { useListMessages } from "../api/list-messages";

export const ChatHistory = ({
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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
  return (
    <>
      {messages?.map((message, i) => (
        <React.Fragment key={`${message.id}-${i}`}>
          <MessageComponentRender message={message} />
        </React.Fragment>
      ))}
      <div ref={messagesEndRef} />
    </>
  );
};
