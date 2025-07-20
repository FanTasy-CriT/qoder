import { useState, useRef } from "react";
import { X, FilePlus, Search, Trash2, Folder } from "lucide-react";

// TODO: Replace with API call to fetch files from backend
// Example: useEffect(() => { fetchFiles().then(setFiles); }, []);
const FilesSidebar = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [files, setFiles] = useState<string[]>(["example.txt", "notes.md"]);
    const [search, setSearch] = useState("");

  const filteredFiles = files.filter((file) => file.toLowerCase().includes(search.toLowerCase()));

  // TODO: Integrate API call to delete file from backend
  const handleDelete = (file: string) => {
    setFiles((prev) => prev.filter((f) => f !== file));
    // Example: await deleteFileAPI(file)
  };


  // File input for uploading files from computer
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList) return;
    // TODO: Integrate API call to upload file to backend
    // Example: uploadFileAPI(fileList[0])
    setFiles((prev) => [...prev, ...Array.from(fileList).map(f => f.name)]);
  };

  return (
    <div
      className={`fixed top-0 right-0 h-full w-72 bg-white shadow-2xl z-[200] transition-transform duration-300 border-l border-gray-200 flex flex-col ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      style={{ minWidth: 288 }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <Folder className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-lg">Files</span>
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-gray-100">
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-4 border-b">
        {/* File upload button only */}
        <div className="mb-3 flex gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded font-medium"
          >
            <FilePlus className="w-4 h-4" /> Upload File
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            style={{ display: "none" }}
            onChange={handleFileInput}
            multiple={false}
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
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {filteredFiles.length === 0 ? (
          <div className="text-gray-400 text-sm text-center mt-8">No files found.</div>
        ) : (
          filteredFiles.map((file) => (
            <div key={file} className="flex items-center justify-between px-2 py-2 rounded hover:bg-gray-50">
              <span className="truncate flex-1">{file}</span>
              <button onClick={() => handleDelete(file)} className="p-1 hover:bg-red-50 rounded">
                <Trash2 className="w-4 h-4 text-red-500" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default FilesSidebar;
