import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getIcon, ICONS } from "@/utils/vars";
// FilesSidebar moved to features/files/files-sidebar.tsx
import FilesSidebar from "@/features/files/files-sidebar";
import OrganizationFilesSidebar from "@/features/files/organization-files-sidebar";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams, NavLink, Outlet } from "react-router";
import {
  CirclePlus,
  ChevronsUpDown,
  Check,
  X,
  Pen,
  Trash2,
} from "lucide-react";

import { CreateAccountModal } from "@/features/chat/components/create-account-modal";
import { CreateOrganizationDialog } from "@/features/chat/components/create-organization-dialog";
import { AddUserDialog } from "@/features/chat/components/add-user-dialog";
import { RenameOrganizationDialog } from "@/features/chat/components/rename-organization-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuItem,
  DropdownMenuShortcut,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { FloatingChatWidget } from "../FloatingChatWidget";

import { useAuth } from "@/hooks/use-auth";
import { ContactSupportMenuItem } from "@/features/contact";
import { ContactFormFloating } from "@/features/contact";

import { useListOrganizationAccountSessions } from "@/features/chat/api/list-organization-account-sessions";
import { useUpdateSession } from "@/features/chat/api/update-session";
import { useDeleteSession } from "@/features/chat/api/delete-session";
import { adjustSessionNameForRename } from "@/utils/generate-session-name";
import { useSidebarResize } from "@/hooks/use-sidebar-resize";
import { AccountSelectButton } from "@/features/chat/components/accounts-select-button";
import { AccountDropdownMenuItem } from "@/features/chat/components/account-dropdown-menu-item";
import { GptModelSelectButton } from "@/features/chat/components/gpt-model-select-button";

import type { Account, Base, Session } from "@/types/models";
import { cn } from "@/utils/cn";
// import { useListMessages } from "@/features/chat/api/list-messages";
import { EnhancedArtifactsDialog } from "@/features/chat/components/enhanced-artifacts-dialog";
import { SubscriptionBanner } from "@/features/subscription/SubscriptionBanner";
import { useQuery } from "@tanstack/react-query";
import { getSubscriptionStatus } from "@/features/subscription/api/subscription";
import { useListUserOrganizations } from "@/features/chat/api/list-user-organization";
import { useGetUserOrganization } from "@/features/chat/api/get-user-organization";
import { useListOrganizationAccounts } from "@/features/chat/api/list-organization-accounts";
import { useGetOrganizationAccount } from "@/features/chat/api/get-organization-account";

const ChatSidebarOrganization = ({
  organizationId,
}: {
  organizationId: string;
}) => {
  const navigate = useNavigate();
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isAddUserDialogOpen, setIsAddUserDialogOpen] = useState(false);
  const [isRenameDialogOpen, setIsRenameDialogOpen] = useState(false);

  const { data: organization } = useGetUserOrganization({
    queryParams: { organizationId },
  });

  const { data: organizations } = useListUserOrganizations({});

  const {
    data: accounts,
    isLoading: accountsLoading,
    error: accountsError,
  } = useListOrganizationAccounts({
    queryParams: { organizationId: selectedOrgId! },
    queryConfig: {
      enabled: !!selectedOrgId,
    },
  });

  // Log accounts query state
  useEffect(() => {
    if (selectedOrgId) {
      console.log("Accounts query state:", {
        selectedOrgId,
        accountsLoading,
        accountsError,
        accounts,
      });
    }
  }, [selectedOrgId, accountsLoading, accountsError, accounts]);

  // Navigate when accounts are loaded
  useEffect(() => {
    console.log("Navigation effect triggered:", {
      selectedOrgId,
      accountsCount: accounts?.length,
      accountsLoading,
      accounts,
    });

    if (selectedOrgId && accounts && accounts.length > 0 && !accountsLoading) {
      console.log("Navigating to:", `/o/${selectedOrgId}/a/${accounts[0].id}`);
      (async () => {
  navigate(`/o/${selectedOrgId}/a/${accounts[0].id}`);
  setSelectedOrgId(null); // Reset selection
      })();
    } else if (
      selectedOrgId &&
      accounts &&
      accounts.length === 0 &&
      !accountsLoading
    ) {
      console.log("No accounts found for organization:", selectedOrgId);
    }
  }, [selectedOrgId, accounts, accountsLoading, navigate]);

  if (!organizations) return;

  const handleClick = (orgId: string) => {
    console.log("Organization clicked:", orgId);
    setSelectedOrgId(orgId);
  };

  const OrganizationIcon = getIcon("organization");
  const AddUserToOrganizationIcon = getIcon("add_user_to_organization");
  const CreateOrganizationIcon = getIcon("create_organization");
  // Helper to close rename dialog from child
  const handleRenameDialogClose = () => setIsRenameDialogOpen(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton
            size="lg"
            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground hover:cursor-pointer"
          >
            <div className="bg-[#0d9488] flex aspect-square size-8 items-center justify-center rounded-lg">
              <OrganizationIcon className="size-4 sm:size-5" color="white" />
            </div>
            <div className="flex flex-col gap-0.5 leading-none">
              <span className="font-medium">{organization?.name}</span>
              <span className="text-xs text-muted-foreground">
                {organization?.description || "No description provided."}
              </span>
            </div>
            <ChevronsUpDown className="ml-auto" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="dropdown-content-width-full w-[calc(100vw-2rem)] sm:w-80 md:w-96 max-w-md mx-4">
          <DropdownMenuGroup>
            {organizations.map((org) => (
              <DropdownMenuItem
                key={org.id}
                onClick={() => handleClick(org.id)}
              >
                <div className="flex flex-col gap-0.5 leading-none py-2">
                  <span className="font-medium">{org.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {org.description || "No description provided."}
                  </span>
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              className="text-xs"
              onClick={() => setIsRenameDialogOpen(true)}
            >
              Rename Organization
              <DropdownMenuShortcut>
                <Pen className="w-4 h-4 sm:w-5 sm:h-5" />
              </DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-xs"
              onClick={() => setIsAddUserDialogOpen(true)}
            >
              Add User to Organization
              <DropdownMenuShortcut>
                <AddUserToOrganizationIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              </DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-xs"
              onClick={() => setIsCreateDialogOpen(true)}
            >
              Create Organization
              <DropdownMenuShortcut>
                <CreateOrganizationIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <CreateOrganizationDialog
        isOpen={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
      />

      <AddUserDialog
        isOpen={isAddUserDialogOpen}
        onClose={() => setIsAddUserDialogOpen(false)}
        organizationId={organizationId!}
      />

      <RenameOrganizationDialog
        isOpen={isRenameDialogOpen}
        onClose={handleRenameDialogClose}
        organizationId={organizationId!}
      />
    </>
  );
};

const ChatSidebarOrganizationSection = ({
  onOpenOrganizationFiles,
  onOpenOrganizationMemories,
}: {
  onOpenOrganizationFiles?: () => void;
  onOpenOrganizationMemories?: () => void;
}) => {
  const OrganizationMemoriesIcon = getIcon("organization_memories");
  const OrganizationFilesIcon = getIcon("organization_files");

  return (
    <SidebarGroup>
      <SidebarGroupLabel>ORGANIZATION</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={onOpenOrganizationMemories}
              className="cursor-pointer w-full flex items-center gap-2"
            >
              <OrganizationMemoriesIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Memories</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={onOpenOrganizationFiles}
              className="cursor-pointer w-full flex items-center gap-2"
            >
              <OrganizationFilesIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Files</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
};

const ChatSidebarWorkspaceSection = ({
  onOpenWorkspaceMemories,
  onOpenWorkspaceFiles,
}: {
  onOpenWorkspaceMemories: () => void;
  onOpenWorkspaceFiles: () => void;
}) => {
  const WorkspaceMemoriesIcon = getIcon("workspace_memories");
  const WorkspaceFilesIcon = getIcon("workspace_files");
  return (
    <SidebarGroup>
      <SidebarGroupLabel>WORKSPACE</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={onOpenWorkspaceMemories}
              className="cursor-pointer w-full flex items-center gap-2"
            >
              <WorkspaceMemoriesIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Memories</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={onOpenWorkspaceFiles}
              className="cursor-pointer w-full flex items-center gap-2"
            >
              <WorkspaceFilesIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Files</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
};

const ChatSidebarGeneralGroupContent = ({
  organizationId,
  accountId,
}: {
  organizationId: string;
  accountId: string;
}) => {
  const sidebarItems = [
    {
      title: "New Chat",
      icon: ICONS["new_chat"],
      url: `/o/${organizationId}/a/${accountId}`,
    },
  ];

  return (
    <SidebarGroup>
      <SidebarGroupLabel>GENERAL</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {sidebarItems.map((item) => (
            <SidebarMenuItem key={item.title} className="">
              <SidebarMenuButton asChild className="cursor-pointer">
                <NavLink
                  to={item.url}
                >
                  <item.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>{item.title}</span>
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
};

const ChatSidebarWorkspace = ({
  onAccountClick,
  onShowNewCreateAccountModal,
  onCreateAccount,
}: {
  onAccountClick: (accountId: string) => void;
  onShowNewCreateAccountModal: (value: boolean) => void;
  onCreateAccount: () => void;
}) => {
  const { accountId, organizationId } = useParams();

  const { data: accountsList } = useListOrganizationAccounts({
    queryParams: {
      organizationId: organizationId!,
    },
  });

  const { data: account } = useGetOrganizationAccount({
    queryParams: {
      organizationId: organizationId!,
      accountId: accountId!,
    },
  });

  if (accountsList?.length === 0) {
    onShowNewCreateAccountModal(true);
  }

  const accountsDropdownOptions = [
    {
      name: "Create Workspace",
      icon: <CirclePlus />,
    },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton
          size="lg"
          className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground hover:cursor-pointer"
        >
          <AccountSelectButton
            accountName={account?.name || ""}
            accountDescription={account?.description || ""}
          />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="dropdown-content-width-full w-[calc(100vw-2rem)] sm:w-80 md:w-96 max-w-md mx-4">
        <DropdownMenuGroup>
          {accountsList?.map((account) => (
            <AccountDropdownMenuItem
              key={account.id}
              name={account.name}
              description={account.description || ""}
              handleClick={() => onAccountClick(account.id)}
            />
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {accountsDropdownOptions.map((item) => (
            <DropdownMenuItem
              key={item.name}
              className="text-xs"
              onClick={() => {
                if (item.name === "Create Workspace") {
                  onCreateAccount();
                }
              }}
            >
              {item.name}
              <DropdownMenuShortcut>{item.icon}</DropdownMenuShortcut>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const ChatSidebarSessionsGroupContent = ({
  onSessionClick,
}: {
  onSessionClick: (sessionId: string) => void;
}) => {
  const { sessionId, accountId, organizationId } = useParams();
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [deleteConfirmSession, setDeleteConfirmSession] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: sessions } = useListOrganizationAccountSessions({
    queryParams: {
      query: {
        organization_id: organizationId!,
        account_id: accountId!,
      },
    },
    queryConfig: {
      enabled: !!accountId && !!organizationId,
    },
  });

  // const { data: messages } = useListMessages({
  //   queryParams: {
  //     query: {
  //       account_id: accountId!,
  //       session_id: sessionId!,
  //     },
  //   },
  //   queryConfig: {
  //     enabled: !!accountId && !!sessionId,
  //   },
  // });

  const updateSession = useUpdateSession({
    mutationConfig: {
      onSuccess: () => {
        toast.success("Chat renamed successfully");
        setEditingSessionId(null);
        setEditingTitle("");
        queryClient.invalidateQueries({
          queryKey: [
            "organization",
            organizationId,
            "account",
            accountId,
            "sessions",
          ],
        });
      },
      onError: () => {
        toast.error("Failed to rename chat");
      },
    },
  });

  const deleteSession = useDeleteSession({
    mutationConfig: {
      onSuccess: (_, variables) => {
        toast.success("Chat deleted successfully");
        setDeleteConfirmSession(null);

        // If the deleted session is the currently active session, navigate to the workspace home
        if (sessionId === variables.query.session_id) {
          navigate(`/o/${organizationId}/a/${accountId}`);
        }

        queryClient.invalidateQueries({
          queryKey: [
            "organization",
            organizationId,
            "account",
            accountId,
            "sessions",
          ],
        });
      },
      onError: () => {
        toast.error("Failed to delete chat");
      },
    },
  });

  // useEffect(() => {
  //   if (messages && messages?.length === 4) {
  //     queryClient.invalidateQueries({
  //       queryKey: [
  //         "sessions",
  //         {
  //           account_id: accountId,
  //         },
  //       ],
  //     });
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [messages]);

  const handleStartEdit = (item: Session & Base, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(item.id);
    setEditingTitle(item.title);
  };

  const handleSaveEdit = (e: React.FormEvent | React.KeyboardEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (editingSessionId && editingTitle.trim()) {
      // Generate incremental name if there are conflicts
      const adjustedTitle = adjustSessionNameForRename(
        editingTitle.trim(),
        sessions || [],
        editingSessionId
      );

      updateSession.mutate({
        query: {
          organization_id: organizationId!,
          account_id: accountId!,
          session_id: editingSessionId,
        },
        data: { title: adjustedTitle },
      });

      // Update the editing title to show the adjusted name
      if (adjustedTitle !== editingTitle.trim()) {
        setEditingTitle(adjustedTitle);
      }
    }
  };

  const handleCancelEdit = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    setEditingSessionId(null);
    setEditingTitle("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveEdit(e);
    } else if (e.key === "Escape") {
      handleCancelEdit();
    }
  };

  const handleStartDelete = (
    session: { id: string; title: string },
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    setDeleteConfirmSession(session);
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmSession) {
      deleteSession.mutate({
        query: {
          organization_id: organizationId!,
          account_id: accountId!,
          session_id: deleteConfirmSession.id,
        },
      });
    }
  };

  const handleCancelDelete = () => {
    setDeleteConfirmSession(null);
  };

  return (
    <>
      <SidebarGroup>
        <SidebarGroupLabel>SESSION HISTORY</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {sessions &&
              sessions.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <div
                    className={cn(
                      "group/session flex items-center justify-between w-full p-2 rounded-md cursor-pointer transition-all duration-200 ease-in-out",
                      sessionId === item.id
                        ? "border-l-[3px] border-teal-500 bg-teal-50/50"
                        : "hover:bg-gray-50 border-l-[3px] border-transparent"
                    )}
                    onClick={() => !editingSessionId && onSessionClick(item.id)}
                  >
                    {editingSessionId === item.id ? (
                      <form
                        onSubmit={handleSaveEdit}
                        className="flex items-center gap-1 flex-1"
                      >
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={handleKeyDown}
                          className="flex-1 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-teal-500"
                          autoFocus
                          onClick={(e) => e.stopPropagation()}
                        />
                        <div className="flex items-center gap-0.5">
                          <button
                            type="submit"
                            disabled={updateSession.isPending}
                            className="p-1 cursor-pointer hover:bg-gray-200 rounded"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Check className="w-3 h-3 text-green-600" />
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="p-1 cursor-pointer hover:bg-gray-200 rounded"
                          >
                            <X className="w-3 h-3 text-gray-600" />
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="flex-1 truncate text-sm">
                            {item.title}
                          </span>
                          <span className="text-xs text-gray-500 truncate">
                            {item.assistant?.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 opacity-0 group-hover/session:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => handleStartEdit(item, e)}
                            className="p-1 cursor-pointer hover:bg-gray-200 rounded"
                            title="Edit session"
                          >
                            <Pen className="w-3 h-3 text-gray-600" />
                          </button>
                          <button
                            onClick={(e) => handleStartDelete(item, e)}
                            className="p-1 cursor-pointer hover:bg-gray-200 rounded"
                            title="Delete session"
                          >
                            <Trash2 className="w-3 h-3 text-red-600" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </SidebarMenuItem>
              ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      <AlertDialog
        open={!!deleteConfirmSession}
        onOpenChange={() => !deleteSession.isPending && handleCancelDelete()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Session</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteConfirmSession?.title}"?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={handleCancelDelete}
              disabled={deleteSession.isPending}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={deleteSession.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteSession.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

const ChatSidebarUserDropdown = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Get subscription status for Pro badge
  const { data: subscriptionData } = useQuery({
    queryKey: ["subscription-status"],
    queryFn: getSubscriptionStatus,
  });

  // Helper function to get display name
  const getDisplayName = () => {
    if (!user?.profile) return user?.email || "User";

    const { first_name, last_name, nickname } = user.profile;

    // If both first and last name exist, show full name
    if (first_name && last_name) {
      return `${first_name} ${last_name}`;
    }

    // If only first name exists, show first name
    if (first_name && !last_name) {
      return first_name;
    }

    // If no first name and last name, but nickname exists, show nickname
    if (!first_name && !last_name && nickname) {
      return nickname;
    }

    // Fall back to email
    return user?.email || "User";
  };

  // Helper function to get avatar initial
  const getAvatarInitial = () => {
    if (user?.profile?.first_name) {
      return user.profile.first_name[0];
    }
    if (user?.profile?.nickname) {
      return user.profile.nickname[0];
    }
    return user?.email?.[0] || "U";
  };

  const isProUser = subscriptionData?.status === "active";

  const ProfileIcon = getIcon("profile");
  const SignOutIcon = getIcon("sign_out");

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="relative">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src="" alt="" />
                  <AvatarFallback className="rounded-lg">
                    {getAvatarInitial().toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                {isProUser && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-4 h-4 text-[10px] font-bold bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-full border border-white">
                    P
                  </span>
                )}
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{getDisplayName()}</span>
                <span className="font-mabry-pro-light">{user?.email}</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="dropdown-content-width-full w-[calc(100vw-2rem)] sm:w-64 md:w-72 max-w-xs mx-4">
            <DropdownMenuItem
              onClick={() => navigate("/profile")}
              className="flex items-center gap-2"
            >
              <ProfileIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              View Profile
            </DropdownMenuItem>
            <ContactSupportMenuItem />
            <DropdownMenuItem
              onClick={logout}
              className="flex items-center gap-2"
            >
              <SignOutIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

const Header = () => {
  const [selectedModel, setSelectedModel] = useState("gpt-5");
  const [isOpen, setIsOpen] = useState(false);

  const modelOptions = [
    {
      value: "gpt-5",
      label: "GPT-5",
      description: "Latest and most advanced model",
      badge: "NEW",
    },
    {
      value: "gpt-4.1",
      label: "GPT-4.1",
      description: "Most capable model, best for complex tasks",
      badge: "POPULAR",
    },
    {
      value: "gpt-4o",
      label: "GPT-4o",
      description: "Fastest model, optimized for speed",
      badge: "FAST",
    },
    {
      value: "o3-mini",
      label: "o3-mini",
      description: "Advanced reasoning capabilities",
      badge: "REASONING",
    },
  ];

  const handleModelSelect = (modelValue: string) => {
    setSelectedModel(modelValue);
    setIsOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
  };

  return (
    <>
      <header className="sticky top-0 flex justify-between h-16 shrink-0 items-center gap-2 px-4 z-40 bg-gray-50">
        <div className="flex items-center gap-2">
          <SidebarTrigger className="md:hidden" />
          <div className="hidden md:block">
            <SidebarTrigger />
          </div>
          <DropdownMenu open={isOpen} onOpenChange={handleOpenChange}>
            <DropdownMenuTrigger asChild>
              <div>
                <GptModelSelectButton selectedModel={selectedModel} />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="min-w-[200px] z-[100] bg-white border border-gray-200 shadow-xl rounded-lg p-2 max-w-[90vw] w-[calc(100vw-15rem)] sm:w-80"
              align="start"
              sideOffset={12}
            >
              <div className="px-3 py-2 border-b border-gray-100 mb-1">
                <h3 className="text-sm font-semibold text-gray-900">
                  Select Model
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Choose the AI model for your conversations
                </p>
              </div>
              <DropdownMenuGroup>
                {modelOptions.map((model) => (
                  <DropdownMenuItem
                    key={model.value}
                    className="relative px-3 py-3 cursor-grab hover:cursor-grab focus:cursor-grab rounded-md hover:bg-blue-50 focus:bg-blue-50 transition-colors duration-150"
                    onClick={() => handleModelSelect(model.value)}
                  >
                    <div className="flex items-start justify-between w-full">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-medium text-gray-900 text-sm">
                            {model.label}
                          </span>
                          {model.badge && (
                            <span
                              className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                                model.badge === "NEW"
                                  ? "bg-yellow-100 text-yellow-700 border border-yellow-300"
                                  : model.badge === "POPULAR"
                                  ? "bg-blue-100 text-blue-700"
                                  : model.badge === "FAST"
                                  ? "bg-green-100 text-green-700"
                                  : model.badge === "REASONING"
                                  ? "bg-purple-100 text-purple-700"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {model.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 leading-relaxed">
                          {model.description}
                        </p>
                      </div>
                      {selectedModel === model.value && (
                        <div className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-600 ml-3 flex-shrink-0">
                          <span className="text-white text-xs font-bold">
                            ✓
                          </span>
                        </div>
                      )}
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
              <div className="px-3 py-2 border-t border-gray-100 mt-1">
                <p className="text-xs text-gray-400">
                  💡 Model affects response quality and speed
                </p>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    </>
  );
};

export const ChatLayout = () => {
  const [isFilesSidebarOpen, setIsFilesSidebarOpen] = useState(false);
  const [isOrganizationFilesSidebarOpen, setIsOrganizationFilesSidebarOpen] =
    useState(false);
  const navigate = useNavigate();
  const { organizationId, accountId } = useParams();
  const queryClient = useQueryClient();

  // Resizable sidebar
  const { sidebarWidth, isResizing, handleMouseDown } = useSidebarResize();

  const [showCreateAccountModal, setShowCreateAccountModal] = useState(false);
  const forceCreateNewAccount = false; // Static value since setter was unused
  const [isArtifactsDialogOpen, setIsArtifactsDialogOpen] = useState(false);
  const [artifactsDialogTab, setArtifactsDialogTab] = useState<
    "workspace" | "organization"
  >("workspace");
  // const [openGeneralAssistantChat, setOpenGeneralAssistantChat] =
  const handleCreateAccount = () => {
    setShowCreateAccountModal(true);
  };

  const handleSessionClick = (sessionId: string) => {
    navigate(`/o/${organizationId}/a/${accountId!}/s/${sessionId}`);
  };
  const handleAccountClick = (accountId: string) => {
    navigate(`/o/${organizationId}/a/${accountId}`);
  };

  const [artifactsDialogMode, setArtifactsDialogMode] = useState<
    "workspace-only" | "organization-only" | "both"
  >("both");

  const handleOpenOrganizationMemories = () => {
    setArtifactsDialogMode("organization-only");
    setArtifactsDialogTab("organization");
    setIsArtifactsDialogOpen(true);
  };

  const handleOpenWorkspaceMemories = () => {
    setArtifactsDialogMode("workspace-only");
    setArtifactsDialogTab("workspace");
    setIsArtifactsDialogOpen(true);
  };

  const handleOpenWorkspaceFiles = () => {
    setIsFilesSidebarOpen(true);
  };

  const handleOpenOrganizationFiles = () => {
    setIsOrganizationFilesSidebarOpen(true);
  };
  const handleAccountCreated = (account: Account & Base) => {
    // If this is a personal account, navigate directly to it
    if (account.is_personal) {
      navigate(`/a/${account.id}`);
    } else {
      // If not personal, try to find the personal account and navigate there instead
      // This handles the case where a workspace was created but we want to go to personal
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      // Give a small delay for the query to update, then find personal account
      setTimeout(() => {
        const accounts = queryClient.getQueryData<(Account & Base)[]>([
          "accounts",
        ]);
        if (accounts) {
          const personalAccount = accounts.find(
            (acc: Account & Base) => acc.is_personal
          );
          const target = `/o/${organizationId}/a/${personalAccount?.id || account.id}`;
          navigate(target);
        } else {
          navigate(`/o/${organizationId}/a/${account.id}`);
        }
      }, 100);
    }
  };

  return (
    <>
      <SubscriptionBanner />
      <SidebarProvider
        sidebarWidth={sidebarWidth}
        isResizing={isResizing}
        handleMouseDown={handleMouseDown}
      >
        <Sidebar>
          <SidebarHeader />
          <SidebarContent className="p-1 overflow-x-hidden flex flex-col min-h-0">
            <ChatSidebarOrganization organizationId={organizationId!} />
            <ChatSidebarOrganizationSection
              onOpenOrganizationFiles={handleOpenOrganizationFiles}
              onOpenOrganizationMemories={handleOpenOrganizationMemories}
            />
            <SidebarSeparator />
            <ChatSidebarWorkspace
              onShowNewCreateAccountModal={() => {}}
              onAccountClick={handleAccountClick}
              onCreateAccount={handleCreateAccount}
            />
            <div className="flex flex-col flex-1 min-h-0 overflow-y-auto hide-scrollbar">
              <ChatSidebarWorkspaceSection
                onOpenWorkspaceMemories={handleOpenWorkspaceMemories}
                onOpenWorkspaceFiles={handleOpenWorkspaceFiles}
              />
              <ChatSidebarGeneralGroupContent
                organizationId={organizationId!}
                accountId={accountId!}
              />

              <ChatSidebarSessionsGroupContent
                onSessionClick={handleSessionClick}
              />
            </div>
          </SidebarContent>
          <SidebarFooter>
            <ChatSidebarUserDropdown />
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="bg-gray-50">
          <Header />
          <div className="flex flex-1 flex-col gap-4 bg-gray-50">
            <Outlet />
          </div>
          <FloatingChatWidget />
          <ContactFormFloating 
            position="bottom-right" 
            offset={{ bottom: 24, right: 100 }} 
          />
        </SidebarInset>
        <FilesSidebar
          isOpen={isFilesSidebarOpen}
          onClose={() => setIsFilesSidebarOpen(false)}
        />
        <OrganizationFilesSidebar
          isOpen={isOrganizationFilesSidebarOpen}
          onClose={() => setIsOrganizationFilesSidebarOpen(false)}
        />
      </SidebarProvider>
      <CreateAccountModal
        isOpen={showCreateAccountModal}
        onClose={() => setShowCreateAccountModal(false)}
        onSuccess={handleAccountCreated}
        isForced={forceCreateNewAccount}
      />
      <EnhancedArtifactsDialog
        accountId={accountId}
        isOpen={isArtifactsDialogOpen}
        onClose={() => setIsArtifactsDialogOpen(false)}
        defaultTab={artifactsDialogTab}
        mode={artifactsDialogMode}
      />
    </>
  );
};
