import { ChatBubble } from "@/features/chat/components/chat-bubble";
import { ToolCallWithResult } from "@/features/chat/components/tool-call-with-result";
import type {
  Message,
  MessageOutputFunctionCallType,
  MessageOutputFunctionCallOutputType,
} from "@/types/models";

interface MessageComponentRenderProps {
  message: Message;
  messages: Message[];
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
      return <div className="text-gray-500 text-sm">🔍 Web Search</div>;
    }
    case "file_search_call": {
      return <div className="text-gray-500 text-sm">📁 File Search</div>;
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
      const data = message.output as any;
      const content = data.content
        ? data.content.map((d: any) => d.text).join("")
        : "";
      return <ChatBubble content={content} isUser={false} />;
    }
    default:
      return null;
  }
};
