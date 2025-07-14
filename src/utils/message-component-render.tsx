import { ChatBubble } from "@/features/chat/components/chat-bubble";
import { ToolCallIndicatorBadge } from "@/features/chat/components/tool-call-indicator-badge";
import type { Message, MessageOutputMessageType } from "@/types/models";
import { COMPONENT_RENDER_DEFAULT_PROPS } from "./vars";
import type { AgentResponseFunctionCallEvent } from "@/types/api";
import { FunctionToolCallAccordion } from "@/features/chat/components/function-tool-call-accordion";
import { Paragraph } from "@/features/chat/components/paragraph";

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
    case "web_search_call": {
      const comp = COMPONENT_RENDER_DEFAULT_PROPS.web_search_call;
      return <ToolCallIndicatorBadge text={comp.text} icon={comp.icon} />;
    }
    case "file_search_call": {
      const comp = COMPONENT_RENDER_DEFAULT_PROPS.file_search_call;
      return <ToolCallIndicatorBadge text={comp.text} icon={comp.icon} />;
    }
    case "function_call": {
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
          <Paragraph text={args.body} />
        </FunctionToolCallAccordion>
      );
    }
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
