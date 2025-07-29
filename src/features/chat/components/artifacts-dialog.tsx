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

import { Trash2, ClipboardPaste, Brain } from "lucide-react";
import { useListArtifacts } from "../api/list-artifacts";
import type { Account, Artifact } from "@/types/models";
import { useEffect, useState } from "react";
import { useDeleteArtifact } from "../api/delete-artifact";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useParams } from "react-router";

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
import { ArtifactFormModal } from "./artifact-form-modal";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Search } from "lucide-react";

const CopyToWorkspaceArtifactDialog = ({
  accountId,
  artifact,
}: {
  accountId: string;
  artifact: Artifact & { id: string };
}) => {
  const { organizationId } = useParams();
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
        toast.success("Memory successfully cloned to workspace!");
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
        organization_id: organizationId, // Always include organization_id
      });
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button size="icon" variant="outline" className="h-8 w-8">
          <ClipboardPaste className="h-3 w-3" />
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
        toast.success("Memory successfully deleted!");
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
          className="h-8 w-8 hover:bg-red-50 hover:border-red-200"
        >
          <Trash2 className="h-3 w-3 text-red-500" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Memory</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete "{title}"? This memory will be
            permanently removed.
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
  onEdit,
}: {
  accountId: string;
  artifact: Artifact & { id: string };
  onEdit: (artifact: Artifact & { id: string }) => void;
}) => {
  const getTypeLabel = (type: string) => {
    const typeMap: Record<string, string> = {
      company_profile: "Company Profile",
      competitive_analysis: "Competitive Analysis",
      industry_insights: "Industry Insights",
      market_research: "Market Research",
      stakeholder_research: "Stakeholder Research",
      customer_profile: "Customer Profile",
      meeting_prep: "Meeting Preparation",
      sales_strategy: "Sales Strategy",
      meeting_notes: "Meeting Notes",
      research_summary: "Research Summary",
      project_documentation: "Project Documentation",
      other: "Other",
    };
    return typeMap[type] || type;
  };

  return (
    <Card className="group hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex justify-between items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary" className="text-xs">
                {getTypeLabel(artifact.type)}
              </Badge>
            </div>
            <h3 className="font-medium text-sm mb-2 line-clamp-2">
              {artifact.title}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
              {artifact.body}
            </p>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              size="icon"
              variant="outline"
              className="h-8 w-8"
              onClick={() => onEdit(artifact)}
            >
              <Edit className="h-3 w-3" />
            </Button>
            <CopyToWorkspaceArtifactDialog
              accountId={accountId}
              artifact={artifact}
            />
            <DeleteArtifactDialog
              artifactId={artifact.id}
              title={artifact.title}
            />
          </div>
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
  const [searchQuery, setSearchQuery] = useState("");
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingArtifact, setEditingArtifact] = useState<
    (Artifact & { id: string }) | null
  >(null);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");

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

  const filteredArtifacts =
    artifacts.data?.filter(
      (artifact) =>
        artifact.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        artifact.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        artifact.type.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

  const handleCreateNew = () => {
    setFormMode("create");
    setEditingArtifact(null);
    setFormModalOpen(true);
  };

  const handleEdit = (artifact: Artifact & { id: string }) => {
    setFormMode("edit");
    setEditingArtifact(artifact);
    setFormModalOpen(true);
  };

  const handleFormClose = () => {
    setFormModalOpen(false);
    setEditingArtifact(null);
  };

  if (!accountId) return;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={() => onClose()}>
        <DialogContent className="w-6xl max-w-6xl max-h-[85vh] overflow-hidden">
          <DialogHeader>
            <div className="flex items-center justify-between pr-6">
              <div className="flex items-center gap-2">
                <Brain />
                <DialogTitle>Memories</DialogTitle>
                <Badge variant="outline" className="ml-2">
                  {filteredArtifacts.length}
                </Badge>
              </div>
              <Button onClick={handleCreateNew} className="gap-2">
                <Plus className="h-4 w-4" />
                Create Memory
              </Button>
            </div>
            <DialogDescription>
              Manage and organize your saved memories to provide context for AI
              assistants.
            </DialogDescription>
          </DialogHeader>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search memories by title, content, or type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Memories List */}
          <div className="flex-1 overflow-y-auto max-h-[50vh]">
            {artifacts.isLoading ? (
              <div className="flex items-center justify-center h-32">
                <p className="text-muted-foreground">Loading memories...</p>
              </div>
            ) : filteredArtifacts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-center">
                <Brain className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-muted-foreground mb-1">
                  {searchQuery
                    ? "No memories found matching your search"
                    : "No memories yet"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {searchQuery
                    ? "Try adjusting your search terms"
                    : "Create your first memory to get started"}
                </p>
              </div>
            ) : (
              <div className="grid gap-3">
                {filteredArtifacts.map((artifact) => (
                  <Artifact
                    key={artifact.id}
                    artifact={artifact}
                    accountId={accountId}
                    onEdit={handleEdit}
                  />
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <ArtifactFormModal
        isOpen={formModalOpen}
        onClose={handleFormClose}
        accountId={accountId}
        artifact={editingArtifact}
        mode={formMode}
      />
    </>
  );
};
