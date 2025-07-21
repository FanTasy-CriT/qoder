import {
  X,
  FileText,
  File,
  FileCode2,
  FileJson,
  FileTerminal,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";
import type { FileMetadata } from "@/types/models";
import CircularProgress from "../../chat/components/circular-progress";

interface FileItemProps {
  file: FileMetadata;
  onDelete?: (fileId: string) => void;
  onClick?: () => void;
  className?: string;
  isUploading?: boolean;
  uploadProgress?: number;
  isDeleting?: boolean;
}

const getFileIcon = (fileName: string) => {
  const extension = fileName.split(".").pop()?.toLowerCase();

  switch (extension) {
    case "pdf":
      return <FileText className="w-5 h-5" />;
    case "doc":
    case "docx":
      return <FileText className="w-5 h-5" />;
    case "txt":
    case "md":
      return <FileText className="w-5 h-5" />;
    case "json":
      return <FileJson className="w-5 h-5" />;
    case "js":
    case "ts":
    case "jsx":
    case "tsx":
      return <FileCode2 className="w-5 h-5" />;
    case "sh":
    case "bash":
      return <FileTerminal className="w-5 h-5" />;
    default:
      return <File className="w-5 h-5" />;
  }
};

const getIconColor = (fileName: string) => {
  const extension = fileName.split(".").pop()?.toLowerCase();

  switch (extension) {
    case "pdf":
      return "bg-red-500";
    case "doc":
    case "docx":
      return "bg-blue-500";
    case "txt":
    case "md":
      return "bg-gray-500";
    case "json":
      return "bg-yellow-500";
    case "js":
    case "ts":
    case "jsx":
    case "tsx":
      return "bg-blue-600";
    case "sh":
    case "bash":
      return "bg-green-600";
    default:
      return "bg-gray-400";
  }
};

const getFileTypeLabel = (fileName: string) => {
  const extension = fileName.split(".").pop()?.toLowerCase();
  return extension?.toUpperCase() || "FILE";
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return (
    Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  );
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const FileItem = ({
  file,
  onDelete,
  onClick,
  className,
  isUploading = false,
  uploadProgress = 0,
  isDeleting = false,
}: FileItemProps) => {
  return (
    <div
      className={cn(
        "relative flex items-center gap-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors duration-200",
        className
      )}
    >
      {/* File Icon */}
      <div
        className={cn(
          "flex items-center justify-center w-10 h-10 rounded-lg text-white flex-shrink-0",
          getIconColor(file.filename)
        )}
      >
        {isUploading ? (
          <CircularProgress
            progress={uploadProgress}
            size={32}
            strokeWidth={2}
          />
        ) : (
          getFileIcon(file.filename)
        )}
      </div>

      {/* File Info */}
      <div className="flex-1 min-w-0" onClick={onClick}>
        <p className="text-sm font-medium truncate cursor-pointer">
          {file.filename}
        </p>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span>{getFileTypeLabel(file.filename)}</span>
          <span>•</span>
          <span>{formatFileSize(file.size)}</span>
          <span>•</span>
          <span>{formatDate(file.upload_date)}</span>
        </div>
      </div>

      {/* Delete Button */}
      {onDelete && (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(file.file_id);
          }}
          disabled={isUploading || isDeleting}
          className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600 flex-shrink-0"
        >
          {isDeleting ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
          ) : (
            <Trash2 className="w-4 h-4" />
          )}
        </Button>
      )}
    </div>
  );
};
