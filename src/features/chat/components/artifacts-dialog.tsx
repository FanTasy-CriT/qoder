import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { SparklesIcon, Trash2, ClipboardPaste } from "lucide-react";
import { useListArtifacts } from "../api/list-artifacts";
import type { Account, Artifact } from "@/types/models";
import { useEffect, useState } from "react";
import { useDeleteArtifact } from "../api/delete-artifact";
import { useQueryClient } from "@tanstack/react-query";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

import { useListAccounts } from "../api/list-accounts";
import { AccountDropdownMenuItem } from "./account-dropdown-menu-item";
import { useCreateArtifact } from "../api/create-artifact";
import { useAccount } from "../api/get-account";

const CopyToWorkspaceArtifactDialog = ({
  accountId,
  artifact,
}: {
  accountId: string;
  artifact: Artifact & { id: string };
}) => {
  const [selectedWorkspace, setSelectedWorkspace] = useState<
    null | (Account & { id: string })
  >(null);

  const { data: accountsList } = useListAccounts({
    queryParams: {
      query: {
        is_general_assistant_account: false,
      },
    },
  });

  const { data: account } = useAccount({
    queryParams: {
      accountId: accountId,
    },
  });

  useEffect(() => {
    if (account === undefined) return;
    setSelectedWorkspace(account);
  }, [account]);

  const queryClient = useQueryClient();

  const createArtifact = useCreateArtifact({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["artifacts"] });
      },
    },
  });

  const handleSetSelectedWorkspace = (account: Account & { id: string }) => {
    setSelectedWorkspace(account);
  };

  const handleCopyToWorkspace = () => {
    if (selectedWorkspace !== null) {
      createArtifact.mutate({
        ...artifact,
        account_id: selectedWorkspace.id,
        origin_type: "User",
      });
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="icon"
          variant="outline"
          className="group-hover:opacity-100 transition-opacity flex-shrink-0"
        >
          <ClipboardPaste className="h-4 w-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Copy to Workspace</AlertDialogTitle>
          <AlertDialogDescription>
            Select the workspace to copy the memory to.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div>
          {selectedWorkspace && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-medium">{selectedWorkspace.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {selectedWorkspace.description}
                  </span>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="dropdown-content-width-full">
                {accountsList ? (
                  accountsList?.map((account) => (
                    <AccountDropdownMenuItem
                      key={account.id}
                      name={account.name}
                      description={account.description || ""}
                      handleClick={() => handleSetSelectedWorkspace(account)}
                    />
                  ))
                ) : (
                  <DropdownMenuItem disabled>
                    <p>No other workspaces found.</p>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleCopyToWorkspace}>
            Copy
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const DeleteArtifactDialog = ({
  artifactId,
  title,
}: {
  artifactId: string;
  title: string;
}) => {
  const queryClient = useQueryClient();
  const deleteArtifact = useDeleteArtifact({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["artifacts"] });
      },
    },
  });

  const handleDelete = (artifactId: string) => {
    deleteArtifact.mutate({ artifactId });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="icon"
          variant="outline"
          className="group-hover:opacity-100 transition-opacity flex-shrink-0"
        >
          <Trash2 className="h-4 w-4" color="red" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Memory</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete "{title}"? This memory will be permanently removed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => handleDelete(artifactId)}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const Artifact = ({
  accountId,
  artifact,
}: {
  accountId: string;
  artifact: Artifact & { id: string };
}) => {
  return (
    <Card className="group">
      <CardContent>
        <div className="flex justify-between items-start gap-3">
          <div className="flex-1">
            <h3 className="font-medium text-sm mb-1">{artifact.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {artifact.body}
            </p>
          </div>
          <CopyToWorkspaceArtifactDialog
            accountId={accountId}
            artifact={artifact}
          />
          <DeleteArtifactDialog
            artifactId={artifact.id}
            title={artifact.title}
          />
        </div>
      </CardContent>
    </Card>
  );
};

type ArtifactsDialogProps = {
  accountId?: string;
  isOpen: boolean;
  onClose: () => void;
};

export const ArtifactsDialog = ({
  accountId,
  isOpen,
  onClose,
}: ArtifactsDialogProps) => {
  const artifacts = useListArtifacts({
    queryParams: {
      query: {
        account_id: accountId!,
      },
    },
    queryConfig: {
      enabled: !!accountId,
    },
  });

  useEffect(() => {
    artifacts.refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!accountId) return;

  return (
    <Dialog open={isOpen} onOpenChange={() => onClose()}>
      <DialogContent className="w-6xl max-w-6xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <SparklesIcon />
            <DialogTitle>Memories</DialogTitle>
          </div>
          <DialogDescription>
            Provide additional insights and context to the assistants with your saved memories.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 overflow-y-auto max-h-[60vh] space-y-4">
          {artifacts.data &&
            artifacts.data.map((artifact) => (
              <Artifact
                key={artifact.id}
                artifact={artifact}
                accountId={accountId}
              />
            ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};
