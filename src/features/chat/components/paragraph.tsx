import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export const Paragraph = ({ text }: { text: string }) => {
  return (
    <div className="markdown-content">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
    </div>
  );
};
