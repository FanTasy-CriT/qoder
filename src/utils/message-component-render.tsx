import { ChatBubble } from "@/features/chat/components/chat-bubble";
import type { Message, MessageOutputMessageType } from "@/types/models";

export const ToolCallComponentRender = () => {};
export const MessageComponentRender = ({ message }: { message: Message }) => {
  const isUser = message.sender === "user"; // message can only be from user or assistant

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

  if (!message.output) return null;

  switch (message.output.type) {
    case "message": {
      const contentObj = message.output as MessageOutputMessageType;
      const content = contentObj.content.find((c) => c.type === "output_text");
      if (!content) return null;
      return (
        <ChatBubble
          content={content.text}
          isUser={false}
          attachments={message.attachments}
          showChatBubbleTools={true}
        />
      );
    }
  }
};
