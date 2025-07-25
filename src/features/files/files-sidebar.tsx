import { useState, useRef, useCallback } from "react";
import { X, FilePlus, Search, Folder, Upload } from "lucide-react";
import { toast } from "sonner";
import { useParams } from "react-router";
import { useAccount } from "@/features/chat/api/get-account";
import {
  useAccountFilesUpload,
  useAccountFileDelete,
} from "./api/account-files";
import { FileItem } from "./components/file-item";
import { DeleteFileDialog } from "./components/delete-file-dialog";
import type { FileMetadata } from "@/types/models";
import { SUPPORTED_FILE_EXTENSIONS } from "@/utils/vars";

const FilesSidebar = ({
  isOpen,
  onClose,
  scope = "workspace",
}: {
  isOpen: boolean;
  onClose: () => void;
  scope?: "workspace" | "organization";
}) => {
  const { accountId } = useParams();
  const [search, setSearch] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<FileMetadata | null>(null);
  const [deletingFileId, setDeletingFileId] = useState<string | null>(null);

  // Get account data to access files
  const { data: account, isLoading: isAccountLoading } = useAccount({
    queryParams: { accountId: accountId! },
    queryConfig: { enabled: !!accountId },
  });

  // File upload and delete hooks
  const uploadMutation = useAccountFilesUpload(accountId!);
  const deleteMutation = useAccountFileDelete(accountId!);

  const files = account?.files || [];
  const filteredFiles = files.filter((file) =>
    file.filename.toLowerCase().includes(search.toLowerCase())
  );

  // File deletion
  const handleDeleteClick = (fileId: string) => {
    const file = files.find((f) => f.file_id === fileId);
    if (file) {
      setFileToDelete(file);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!fileToDelete) return;

    setDeletingFileId(fileToDelete.file_id);
    try {
      await deleteMutation.mutateAsync(fileToDelete.file_id);
      toast.success(`File "${fileToDelete.filename}" deleted successfully`);
      setFileToDelete(null);
    } catch (error) {
      toast.error("Failed to delete file. Please try again.");
      console.error("Delete error:", error);
    } finally {
      setDeletingFileId(null);
    }
  };

  // File upload
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback(
    (fileList: FileList) => {
      const newFiles = Array.from(fileList);

      // Filter valid files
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
          description: `${invalidFiles.length} file(s) will not be uploaded. Supported: PDF, DOCX, TXT, MD.`,
        });
      }

      if (validFiles.length === 0) return;

      // Create FormData and upload
      const formData = new FormData();
      validFiles.forEach((file) => {
        formData.append("files", file);
      });

      uploadMutation.mutation.mutate(formData, {
        onSuccess: (response) => {
          toast.success(
            `Successfully uploaded ${response.files.length} file(s)`
          );
        },
        onError: (error) => {
          toast.error("Failed to upload files. Please try again.");
          console.error("Upload error:", error);
        },
      });
    },
    [uploadMutation.mutation]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList) return;

    processFiles(fileList);
    e.target.value = ""; // Reset input
  };

  // Drag and drop handlers
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set drag over to false if we're leaving the main container
    if (e.currentTarget === e.target) {
      setIsDragOver(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const fileList = e.dataTransfer.files;
    if (fileList && fileList.length > 0) {
      processFiles(fileList);
    }
  };

  if (!accountId) {
    return null;
  }

  return (
    <>
      <div
        className={`fixed top-0 right-0 h-full w-72 bg-white shadow-2xl z-[200] transition-transform duration-300 border-l border-gray-200 flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{ minWidth: 288 }}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {/* Drag overlay */}
        {isDragOver && (
          <div className="absolute inset-0 bg-blue-50 bg-opacity-90 z-10 flex items-center justify-center border-2 border-dashed border-blue-300">
            <div className="text-center">
              <Upload className="w-12 h-12 text-blue-500 mx-auto mb-2" />
              <p className="text-blue-600 font-medium">Drop files to upload</p>
              <p className="text-blue-500 text-sm">PDF, DOCX, TXT, MD</p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div className="flex items-center gap-2">
            <Folder className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-lg">
              {scope === "organization"
                ? "Organization Files"
                : "Workspace Files"}
            </span>
            {files.length > 0 && (
              <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                {files.length}
              </span>
            )}
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b">
          <div className="mb-3 flex gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadMutation.mutation.isPending}
              className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploadMutation.mutation.isPending ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-700"></div>
              ) : (
                <FilePlus className="w-4 h-4" />
              )}
              {uploadMutation.mutation.isPending
                ? "Uploading..."
                : "Upload Files"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
              style={{ display: "none" }}
              onChange={handleFileInput}
              multiple={true}
            />
          </div>
          <div className="flex items-center gap-2 bg-gray-100 rounded px-2 py-1">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search files..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent outline-none flex-1 text-sm"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {isAccountLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="text-center py-12">
              <Folder className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <div className="text-gray-400 text-sm">
                {search ? "No files found" : "No files uploaded yet"}
              </div>
              {!search && (
                <p className="text-gray-300 text-xs mt-2">
                  Upload files or drag & drop them here
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredFiles.map((file) => (
                <FileItem
                  key={file.file_id}
                  file={file}
                  onDelete={handleDeleteClick}
                  isDeleting={deletingFileId === file.file_id}
                  isUploading={false}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <DeleteFileDialog
        file={fileToDelete}
        isOpen={!!fileToDelete}
        onClose={() => setFileToDelete(null)}
        onConfirm={handleDeleteConfirm}
        isDeleting={!!deletingFileId}
      />
    </>
  );
};

export default FilesSidebar;
