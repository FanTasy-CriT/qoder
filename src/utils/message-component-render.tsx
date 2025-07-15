import { ChatBubble } from "@/features/chat/components/chat-bubble";
import { ToolCallIndicatorBadge } from "@/features/chat/components/tool-call-indicator-badge";
import { ToolCallWithResult } from "@/features/chat/components/tool-call-with-result";
import type {
  Message,
  MessageOutputMessageType,
  MessageOutputFunctionCallType,
  MessageOutputFunctionCallOutputType,
} from "@/types/models";
import { COMPONENT_RENDER_DEFAULT_PROPS } from "./vars";
import type { AgentResponseFunctionCallEvent } from "@/types/api";
import { FunctionToolCallAccordion } from "@/features/chat/components/function-tool-call-accordion";
import { Paragraph } from "@/features/chat/components/paragraph";

interface MessageComponentRenderProps {
  message: Message;
  messages?: Message[]; // All messages to find related tool results
}

export const MessageComponentRender = ({
  message,
  messages = [],
}: MessageComponentRenderProps) => {
  const isUser = message.sender === "user";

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
      const data = message.output as MessageOutputFunctionCallType;

      // Find the corresponding result message
      const resultMessage = messages.find(
        (msg) =>
          msg.output?.type === "function_call_output" &&
          (msg.output as MessageOutputFunctionCallOutputType).call_id ===
            data.call_id
      );

      const resultData =
        resultMessage?.output as MessageOutputFunctionCallOutputType;

      return (
        <ToolCallWithResult
          toolName={data.name}
          arguments={data.arguments}
          result={resultData?.output}
          isLoading={false}
        />
      );
    }
    case "function_call_output": {
      // Don't render function_call_output separately, it's handled by function_call
      return null;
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
