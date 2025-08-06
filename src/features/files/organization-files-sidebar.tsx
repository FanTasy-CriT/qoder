import { useState, useRef, useCallback } from "react";
import { X, FilePlus, Search, Folder, Upload } from "lucide-react";
import { toast } from "sonner";
import { useParams } from "react-router";
import { FileItem } from "./components/file-item";
import { DeleteFileDialog } from "./components/delete-file-dialog";
import type { FileMetadata } from "@/types/models";
import { SUPPORTED_FILE_EXTENSIONS } from "@/utils/vars";

const OrganizationFilesSidebar = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const { organizationId } = useParams();
  const [search, setSearch] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<FileMetadata | null>(null);
  const [deletingFileId, setDeletingFileId] = useState<string | null>(null);

  // TODO: Replace with actual organization files API when backend is ready
  const files: FileMetadata[] = [];
  const isLoading = false;

  const filteredFiles = files.filter((file) =>
    file.filename.toLowerCase().includes(search.toLowerCase())
  );

  // File deletion - TODO: Replace with actual API call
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
      // TODO: Implement organization file deletion API
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Placeholder
      toast.success(`File "${fileToDelete.filename}" deleted successfully`);
      setFileToDelete(null);
    } catch (error) {
      toast.error("Failed to delete file. Please try again.");
      console.error("Delete error:", error);
    } finally {
      setDeletingFileId(null);
    }
  };

  // File upload - TODO: Replace with actual API call
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback((fileList: FileList) => {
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

    // TODO: Implement organization file upload API
    toast.success(
      `Will upload ${validFiles.length} file(s) when backend is ready`
    );
  }, []);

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

  if (!organizationId) {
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
            <span className="font-semibold text-lg">Organization Files</span>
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
              disabled={false} // TODO: Update when implementing upload mutation
              className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FilePlus className="w-4 h-4" />
              Upload Files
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
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="text-center py-12">
              <Folder className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <div className="text-gray-400 text-sm">
                {search ? "No files found" : "No organization files yet"}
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

export default OrganizationFilesSidebar;
