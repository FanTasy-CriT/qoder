import { Paperclip, Send, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useSessionWebSocket } from "@/hooks/use-ws";
import { useStreaming } from '@/providers/streaming';
import type { Message } from "@/types/models";
import { SUPPORTED_FILE_EXTENSIONS } from "@/utils/vars";

import { ImagePreview } from "./image-preview";
import { FilePreview } from "./file-preview";
import { useFilesUpload } from "../api/upload-files";
import type { BaseEventResponse } from "@/types/api";

// Debug: Set to true to disable image uploads
const DEBUG_DISABLE_IMAGES = true;

// const chatInputSchema = z.object({
//   content: z.string(),
// });
export type ChatInputType = {
  content: string;
};

export const ChatInput = ({
  onSendMessage,
  sessionId,
  accountId,
  organizationId,
}: {
  className?: string;
  placeholder?: string;
  sessionId: string;
  accountId: string;
  organizationId: string;
  onSendMessage: (data: ChatInputType, files?: File[]) => void;
}) => {
  const { sendJsonMessage, lastJsonMessage } = useSessionWebSocket(sessionId);
  const { isStreaming, setIsStreaming } = useStreaming();

  useEffect(() => {
    const event = lastJsonMessage as BaseEventResponse;
    if (!event) return;
    if (event.event === "processing_session") {
      setIsStreaming(true);
    } else if (event.event === "agent_response") {
      if (event.data.type === "done") {
        setIsStreaming(false);
      }
    }
  }, [lastJsonMessage]);

  const queryClient = useQueryClient();

  const messages = queryClient.getQueryData<Message[]>([
    "organization",
    organizationId,
    "account",
    accountId,
    "session",
    sessionId,
    "messages",
  ]);

  // ref to ensure we only send once
  const didSendInitial = useRef(false);

  // Check if this is a temporary session
  const isTemporarySession =
    sessionId === "temp" || sessionId.startsWith("temp-");

  useEffect(() => {
    // Skip initial message for temporary sessions
    if (isTemporarySession) return;

    // 1) only run after we've fetched (messages !== undefined)
    if (messages === undefined) return;

    // 2) only if truly empty
    if (messages.length !== 0) return;

    // 3) only once
    if (didSendInitial.current) return;

    const content = "I am ready to begin.";
    sendJsonMessage({
      event: "ingest_message",
      data: { content, session_id: sessionId },
    });
    onSendMessage({ content });

    didSendInitial.current = true;
  }, [messages, sendJsonMessage, onSendMessage, sessionId, isTemporarySession]);

  const [inputValue, setInputValue] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useFilesUpload(sessionId);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const filesToUpload = e.target.files;
    const newFiles = Array.from(filesToUpload || []);

    // Filter out invalid files
    const validFiles = newFiles.filter((f) => {
      const ext = f.name.split(".").pop()?.toLowerCase();
      return SUPPORTED_FILE_EXTENSIONS.has(`.${ext}`);
    });
    const invalidFiles = newFiles.filter((f) => {
      const ext = f.name.split(".").pop()?.toLowerCase();
      return !SUPPORTED_FILE_EXTENSIONS.has(`.${ext}`);
    });

    if (invalidFiles.length > 0) {
      toast.error("Invalid file type", {
        description: "Invalid files will not be uploaded.",
      });
    }

    if (validFiles.length === 0) {
      e.target.value = "";
      return;
    }

    setFiles((prev) => [...validFiles, ...prev]);

    validFiles.forEach((_file) => {
      const formData = new FormData();
      formData.append("files", _file);
      uploadMutation.mutation.mutate({ files: formData, fileName: _file.name });
    });

    e.target.value = "";
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveFile = (file: File) => {
    setFiles(files.filter((f) => f !== file));

    uploadMutation.handleRemoveFile(file.name);
  };

  const handleSendMessage = (data: ChatInputType) => {
    const message = data.content.trim();
    if (message === "" && files.length === 0) return;

    // Don't send messages for temporary sessions
    if (isTemporarySession) return;

    setInputValue("");
    // Create attachment metadata from files
    const attachments = files.map((file) => ({
      type: "file",
      name: file.name,
      mimetype: file.type,
      size: file.size,
    }));

    const messageData: {
      content: string;
      session_id: string;
      attachments?: typeof attachments;
    } = {
      content: message,
      session_id: sessionId,
    };

    // Only include attachments if there are files
    if (attachments.length > 0) {
      messageData.attachments = attachments;
    }

    sendJsonMessage({
      event: "ingest_message",
      data: messageData,
    });

    setIsStreaming(true);
    // Clear all files
    uploadMutation.handleRemoveAllFiles();
    setFiles([]);
    onSendMessage(data, files);
  };

  const handleStopGenerating = () => {
    // Send stop_stream event to backend
    sendJsonMessage({
      event: "stop_stream",
      data: { session_id: sessionId },
    });
    console.log("Stop stream event sent for session:", sessionId);
  };

  const getAcceptedFileTypes = () => {
    return DEBUG_DISABLE_IMAGES
      ? ".pdf,.doc,.docx,.txt"
      : "image/*,.pdf,.doc,.docx,.txt";
  };

  return (
    <div className="relative rounded-3xl! bg-background border overflow-hidden shadow-sm pr-2 pt-2">
      {/* File preview section */}
      <div className="mx-3 overflow-x-auto hide-scrollbar mb-2">
        <div className="flex gap-2 flex-row flex-nowrap w-max">
          {files &&
            files.map((file, index) => (
              <div key={`${file.name}-${index}`} className="flex-shrink-0">
                {file.type.includes("image") ? (
                  // TODO: For future image support
                  <ImagePreview
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    // onClick={() => console.log("Image clicked!")}
                    onClose={() => handleRemoveFile(file)}
                    showCloseButton={true}
                    aspectRatio="square"
                    className="w-15 h-15"
                  />
                ) : (
                  <FilePreview
                    file={file}
                    onClose={() => handleRemoveFile(file)}
                    isUploading={
                      uploadMutation.uploadProgressMap[file.name] < 100
                    }
                    uploadProgress={uploadMutation.uploadProgressMap[file.name]}
                  />
                )}
              </div>
            ))}
        </div>
      </div>

      <textarea
        className="w-full border-none px-4 pt-3 pb-0! mb-10! placeholder:text-muted-foreground focus-visible:ring-0 focus:outline-none resize-none sm:text-sm text-base"
        placeholder={
          isTemporarySession 
            ? "Starting session..." 
            : isStreaming 
            ? "AI is responding..." 
            : "Ask Journey AI"
        }
        rows={1}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        disabled={isTemporarySession || isStreaming}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            if (!inputValue?.trim() || isStreaming || isTemporarySession)
              return;
            e.preventDefault();
            handleSendMessage({ content: inputValue });
          }
        }}
        onInput={(e) => {
          const target = e.target as HTMLTextAreaElement;
          target.style.height = "auto";
          target.style.height = Math.min(target.scrollHeight, 128) + "px";
        }}
      />
      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
        <div className="flex flex-wrap gap-1">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={handleClick}
            disabled={isStreaming || isTemporarySession}
            className="h-8 w-8 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={getAcceptedFileTypes()}
              multiple={true}
              onChange={handleInputChange}
              className="hidden"
            />
            <Paperclip size={16} />
            <span className="sr-only">Add attachment</span>
          </Button>
        </div>

        <div className="flex items-center">
          {isStreaming ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleStopGenerating}
              className="h-8 w-8 rounded-lg text-gray-600 hover:text-gray-800 border-gray-300 hover:border-gray-400 p-0"
            >
              <Square size={16} />
              <span className="sr-only">Stop generating</span>
            </Button>
          ) : (
            <Button
              type="submit"
              size="sm"
              variant="secondary"
              onClick={() => handleSendMessage({ content: inputValue })}
              disabled={!inputValue?.trim() || isStreaming || isTemporarySession}
              className="h-8 w-8 rounded-lg bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 p-0"
            >
              <Send size={16} className="text-white" />
              <span className="sr-only">Send message</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
