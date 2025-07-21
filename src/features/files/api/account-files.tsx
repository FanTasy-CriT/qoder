import { useState } from "react";
import { api } from "@/libs/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { FileMetadata } from "@/types/models";

// Account File Upload
export type AccountFileUploadResponse = {
  message: string;
  files: FileMetadata[];
};

export const useAccountFilesUpload = (accountId: string) => {
  // Track upload progress for each file
  const [uploadProgressMap, setUploadProgressMap] = useState<
    Record<string, number>
  >({});

  const queryClient = useQueryClient();

  const mutation = useMutation<AccountFileUploadResponse, Error, FormData>({
    mutationFn: (formData: FormData) =>
      api.post(`/account/${accountId}/files`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress(progressEvent) {
          // For multiple files, we'll show overall progress
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total || 1)
          );

          // Update progress for all files being uploaded
          const fileNames = Array.from(formData.getAll("files")).map(
            (file: any) => file.name
          );

          setUploadProgressMap((prev) => {
            const updated = { ...prev };
            fileNames.forEach((fileName) => {
              updated[fileName] = percentCompleted;
            });
            return updated;
          });
        },
      }),
    onSuccess: () => {
      // Invalidate account query to refresh files list
      queryClient.invalidateQueries({
        queryKey: ["accounts", accountId],
      });
      // Clear progress after successful upload
      setUploadProgressMap({});
    },
    onError: () => {
      // Clear progress on error
      setUploadProgressMap({});
    },
  });

  const handleRemoveFileProgress = (fileName: string) => {
    setUploadProgressMap((prev) => {
      const { [fileName]: _, ...rest } = prev;
      return rest;
    });
  };

  const handleClearAllProgress = () => {
    setUploadProgressMap({});
  };

  return {
    mutation,
    uploadProgressMap,
    handleRemoveFileProgress,
    handleClearAllProgress,
  };
};

// Account File Deletion
export type AccountFileDeleteResponse = {
  message: string;
  deleted_file: FileMetadata;
};

export const useAccountFileDelete = (accountId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (fileId: string) =>
      api.delete(`/account/${accountId}/files/${fileId}`),
    onSuccess: () => {
      // Invalidate account query to refresh files list
      queryClient.invalidateQueries({
        queryKey: ["accounts", accountId],
      });
    },
  });
};
