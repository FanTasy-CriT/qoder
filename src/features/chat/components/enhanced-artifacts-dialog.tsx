import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trash2, Brain, Plus, Edit, Search } from "lucide-react";
import { useListArtifacts } from "../api/list-artifacts";
import { useListOrganizationArtifacts } from "../api/list-organization-artifacts";
import type { Artifact } from "@/types/models";
import { useEffect, useState } from "react";
import { useDeleteArtifact } from "../api/delete-artifact";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArtifactFormModal } from "./artifact-form-modal";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useParams } from "react-router";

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
        queryClient.invalidateQueries({ queryKey: ["organization-artifacts"] });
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

const ArtifactCard = ({
  artifact,
  onEdit,
  isOrganizationScope,
  showOrganizationBadge = true,
}: {
  artifact: Artifact & { id: string };
  onEdit: (artifact: Artifact & { id: string }) => void;
  isOrganizationScope?: boolean;
  showOrganizationBadge?: boolean;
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
              {isOrganizationScope && showOrganizationBadge && (
                <Badge
                  variant="outline"
                  className="text-xs bg-purple-50 text-purple-700"
                >
                  Organization
                </Badge>
              )}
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

type EnhancedArtifactsDialogProps = {
  accountId?: string;
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "workspace" | "organization";
  mode?: "workspace-only" | "organization-only" | "both";
};

export const EnhancedArtifactsDialog = ({
  accountId,
  isOpen,
  onClose,
  defaultTab = "workspace",
  mode = "both",
}: EnhancedArtifactsDialogProps) => {
  const { organizationId } = useParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingArtifact, setEditingArtifact] = useState<
    (Artifact & { id: string }) | null
  >(null);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [activeTab, setActiveTab] = useState<"workspace" | "organization">(
    defaultTab
  );
  const [organizationScope, setOrganizationScope] = useState(false);

  // Workspace artifacts
  const workspaceArtifacts = useListArtifacts({
    queryParams: {
      query: {
        account_id: accountId!,
      },
    },
    queryConfig: {
      enabled: !!accountId && (mode === "both" || mode === "workspace-only"),
    },
  });

  // Organization artifacts
  const organizationArtifacts = useListOrganizationArtifacts({
    queryParams: {
      organizationId: organizationId!,
    },
    queryConfig: {
      enabled:
        !!organizationId &&
        isOpen &&
        (mode === "both" || mode === "organization-only"),
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (mode === "both" || mode === "workspace-only") {
        workspaceArtifacts.refetch();
      }
      if (mode === "both" || mode === "organization-only") {
        organizationArtifacts.refetch();
      }
    }
  }, [isOpen, mode]);

  const getFilteredArtifacts = (
    artifacts: (Artifact & { id: string })[] | undefined,
    scopeFilter?: "workspace-only" | "organization-only"
  ) => {
    if (!artifacts) return [];

    let filtered = artifacts;

    // Apply scope filtering
    if (scopeFilter === "workspace-only") {
      // In workspace-only mode, exclude organization-scoped artifacts
      filtered = artifacts.filter(
        (artifact) => !artifact.is_organization_scoped && artifact.account_id
      );
    } else if (scopeFilter === "organization-only") {
      // In organization-only mode, only show organization-scoped artifacts
      filtered = artifacts.filter(
        (artifact) => artifact.is_organization_scoped || !artifact.account_id
      );
    }

    // Apply search filtering
    return filtered.filter(
      (artifact) =>
        artifact.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        artifact.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        artifact.type.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const filteredWorkspaceArtifacts = getFilteredArtifacts(
    workspaceArtifacts.data,
    mode === "workspace-only" ? "workspace-only" : undefined
  );
  const filteredOrganizationArtifacts = getFilteredArtifacts(
    organizationArtifacts.data,
    mode === "organization-only" ? "organization-only" : undefined
  );

  const handleCreateNew = (isOrgScope = false) => {
    setFormMode("create");
    setEditingArtifact(null);
    setOrganizationScope(isOrgScope);
    setFormModalOpen(true);
  };

  const handleEdit = (artifact: Artifact & { id: string }) => {
    setFormMode("edit");
    setEditingArtifact(artifact);
    setOrganizationScope(false); // Organization artifacts can't be cloned or converted
    setFormModalOpen(true);
  };

  const handleFormClose = () => {
    setFormModalOpen(false);
    setEditingArtifact(null);
    setOrganizationScope(false);
  };

  const getDialogTitle = () => {
    switch (mode) {
      case "organization-only":
        return "Organization Memories";
      case "workspace-only":
        return "Workspace Memories";
      default:
        return "Memories";
    }
  };

  const getEmptyStateText = () => {
    switch (mode) {
      case "organization-only":
        return {
          noResults: "No organization memories yet",
          description: "Create memories shared across all workspaces",
        };
      case "workspace-only":
        return {
          noResults: "No workspace memories yet",
          description: "Create memories specific to this workspace",
        };
      default:
        return {
          noResults: "No memories yet",
          description: "Create memories for your organization or workspace",
        };
    }
  };

  if (!accountId && mode !== "organization-only") return null;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={() => onClose()}>
        <DialogContent className="w-6xl max-w-6xl max-h-[85vh] overflow-hidden">
          <DialogHeader>
            <div className="flex items-center justify-between pr-6">
              <div className="flex items-center gap-2">
                <Brain />
                <DialogTitle>{getDialogTitle()}</DialogTitle>
              </div>
            </div>
          </DialogHeader>

          {mode === "both" ? (
            <Tabs
              value={activeTab}
              onValueChange={(value) =>
                setActiveTab(value as "workspace" | "organization")
              }
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger
                  value="workspace"
                  className="flex items-center gap-2"
                >
                  Workspace
                  <Badge variant="outline" className="ml-1">
                    {filteredWorkspaceArtifacts.length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="organization"
                  className="flex items-center gap-2"
                >
                  Organization
                  <Badge variant="outline" className="ml-1">
                    {filteredOrganizationArtifacts.length}
                  </Badge>
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-2 mt-4 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search memories..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button
                  onClick={() => handleCreateNew(activeTab === "organization")}
                  className="gap-2 shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  Create Memory
                </Button>
              </div>

              <TabsContent value="workspace" className="space-y-4">
                <div className="max-h-[50vh] overflow-y-auto">
                  {workspaceArtifacts.isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  ) : filteredWorkspaceArtifacts.length === 0 ? (
                    <div className="text-center py-12">
                      <Brain className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <div className="text-gray-400 text-sm">
                        {searchQuery
                          ? "No memories found"
                          : "No workspace memories yet"}
                      </div>
                      {!searchQuery && (
                        <p className="text-gray-300 text-xs mt-2">
                          Create memories specific to this workspace
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {filteredWorkspaceArtifacts.map((artifact) => (
                        <ArtifactCard
                          key={artifact.id}
                          artifact={artifact}
                          onEdit={handleEdit}
                          isOrganizationScope={false}
                          showOrganizationBadge={false}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="organization" className="space-y-4">
                <div className="max-h-[50vh] overflow-y-auto">
                  {organizationArtifacts.isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                    </div>
                  ) : filteredOrganizationArtifacts.length === 0 ? (
                    <div className="text-center py-12">
                      <Brain className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <div className="text-gray-400 text-sm">
                        {searchQuery
                          ? "No memories found"
                          : "No organization memories yet"}
                      </div>
                      {!searchQuery && (
                        <p className="text-gray-300 text-xs mt-2">
                          Create memories shared across all workspaces
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {filteredOrganizationArtifacts.map((artifact) => (
                        <ArtifactCard
                          key={artifact.id}
                          artifact={artifact}
                          onEdit={handleEdit}
                          isOrganizationScope={true}
                          showOrganizationBadge={true}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          ) : (
            <>
              <div className="flex items-center gap-2 mt-4 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search memories..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button
                  onClick={() => handleCreateNew(mode === "organization-only")}
                  className="gap-2 shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  Create Memory
                </Button>
              </div>

              <div className="max-h-[50vh] overflow-y-auto">
                {mode === "workspace-only" ? (
                  workspaceArtifacts.isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  ) : filteredWorkspaceArtifacts.length === 0 ? (
                    <div className="text-center py-12">
                      <Brain className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <div className="text-gray-400 text-sm">
                        {searchQuery
                          ? "No memories found"
                          : getEmptyStateText().noResults}
                      </div>
                      {!searchQuery && (
                        <p className="text-gray-300 text-xs mt-2">
                          {getEmptyStateText().description}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {filteredWorkspaceArtifacts.map((artifact) => (
                        <ArtifactCard
                          key={artifact.id}
                          artifact={artifact}
                          onEdit={handleEdit}
                          isOrganizationScope={false}
                          showOrganizationBadge={false}
                        />
                      ))}
                    </div>
                  )
                ) : organizationArtifacts.isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                  </div>
                ) : filteredOrganizationArtifacts.length === 0 ? (
                  <div className="text-center py-12">
                    <Brain className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <div className="text-gray-400 text-sm">
                      {searchQuery
                        ? "No memories found"
                        : getEmptyStateText().noResults}
                    </div>
                    {!searchQuery && (
                      <p className="text-gray-300 text-xs mt-2">
                        {getEmptyStateText().description}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {filteredOrganizationArtifacts.map((artifact) => (
                      <ArtifactCard
                        key={artifact.id}
                        artifact={artifact}
                        onEdit={handleEdit}
                        isOrganizationScope={true}
                        showOrganizationBadge={false}
                      />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ArtifactFormModal
        isOpen={formModalOpen}
        onClose={handleFormClose}
        mode={formMode}
        artifact={editingArtifact}
        accountId={accountId}
        isOrganizationScoped={organizationScope}
      />
    </>
  );
};
