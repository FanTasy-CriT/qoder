import { useEffect, useState } from "react";
import { X, FilePlus, Search, Trash2, Folder } from "lucide-react";
// FilesSidebar moved to features/files/files-sidebar.tsx
import FilesSidebar from "@/features/files/files-sidebar";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams, NavLink, Outlet } from "react-router";
import {
  CirclePlus,
  UserRoundPlus,
  MessageCircle,
  House,
  ChevronsUpDown,
  BotMessageSquare,
  SparklesIcon,
} from "lucide-react";

import { CreateAccountModal } from "@/features/chat/components/create-account-modal";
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
import { Button } from "@/components/ui/button";
import { FloatingChatWidget } from "../FloatingChatWidget";

import { useAuth } from "@/hooks/use-auth";
import { useAccount } from "@/features/chat/api/get-account";
import { useListAccounts } from "@/features/chat/api/list-accounts";

import { useListSessions } from "@/features/chat/api/list-sessions";
import { AccountSelectButton } from "@/features/chat/components/accounts-select-button";
import { AccountDropdownMenuItem } from "@/features/chat/components/account-dropdown-menu-item";
import { GptModelSelectButton } from "@/features/chat/components/gpt-model-select-button";

import type { Account, Base } from "@/types/models";
import { cn } from "@/utils/cn";
import { useListMessages } from "@/features/chat/api/list-messages";
import { ArtifactsDialog } from "@/features/chat/components/artifacts-dialog";
import { SubscriptionBanner } from "@/features/subscription/SubscriptionBanner";
import { useQuery } from "@tanstack/react-query";
import { getSubscriptionStatus } from "@/features/subscription/api/subscription";

const ChatSidebarGeneralGroupContent = ({
  accountId,
}: {
  accountId: string;
}) => {
  const sidebarItems = [
    {
      title: "New Chat",
      icon: MessageCircle,
      url: `/a/${accountId}`,
    },
  ];

  return (
    <SidebarGroup>
      <SidebarGroupLabel>GENERAL</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {sidebarItems.map((item) => (
            <SidebarMenuItem key={item.title} className="">
              <SidebarMenuButton asChild>
                <NavLink to={item.url}>
                  <item.icon />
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

const ChatSidebarHeader = ({
  onAccountClick,
  onShowNewCreateAccountModal,
  onCreateAccount,
}: {
  onAccountClick: (accountId: string) => void;
  onShowNewCreateAccountModal: (value: boolean) => void;
  onCreateAccount: () => void;
}) => {
  const { accountId } = useParams();

  const { data: accountsList } = useListAccounts({
    queryParams: {
      query: {
        is_general_assistant_account: false,
      },
    },
  });

  const { data: account } = useAccount({
    queryParams: { accountId: accountId! },
  });

  if (accountsList?.length === 0) {
    onShowNewCreateAccountModal(true);
  }

  const accountsDropdownOptions = [
    {
      name: "Create Workspace",
      icon: <CirclePlus />,
    },
    {
      name: "Join Workspace",
      icon: <UserRoundPlus />,
    },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton
          size="lg"
          className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
        >
          <AccountSelectButton
            accountName={account?.name || ""}
            accountDescription={account?.description || ""}
          />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="dropdown-content-width-full">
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
  const { sessionId, accountId } = useParams();
  // Reset the session title once messages length reach 4

  const queryClient = useQueryClient();
  const { data: sessions } = useListSessions({
    queryParams: {
      query: {
        account_id: accountId!,
      },
    },
    queryConfig: {
      enabled: !!accountId,
    },
  });

  const { data: messages } = useListMessages({
    queryParams: {
      query: {
        account_id: accountId!,
        session_id: sessionId!,
      },
    },
  });

  useEffect(() => {
    if (messages && messages?.length === 4) {
      queryClient.invalidateQueries({
        queryKey: [
          "sessions",
          {
            account_id: accountId,
          },
        ],
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  return (
    <SidebarGroup>
      <SidebarGroupLabel>HISTORY</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {sessions &&
            sessions.map((item) => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  asChild
                  onClick={() => onSessionClick(item.id)}
                  className={cn(
                    "inline-block truncate max-w-xs",
                    sessionId === item.id ? "bg-neutral-200 rounded-md" : ""
                  )}
                >
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
};

const ChatSidebarUserDropdown = () => {
  const { user, logout } = useAuth();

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
          <DropdownMenuContent className="dropdown-content-width-full">
            <DropdownMenuItem onClick={logout}>Sign Out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

const Header = ({
  isArtifactsDialogOpen,
  setIsArtifactsDialogOpen,
}: {
  isArtifactsDialogOpen: boolean;
  setIsArtifactsDialogOpen: (open: boolean) => void;
}) => {
  const { accountId } = useParams();
  const [selectedModel, setSelectedModel] = useState("gpt-4.1");
  const [isOpen, setIsOpen] = useState(false);

  const modelOptions = [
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
        <div className="flex align-middle">
          <SidebarTrigger />
          <DropdownMenu open={isOpen} onOpenChange={handleOpenChange}>
            <DropdownMenuTrigger asChild>
              <div>
                <GptModelSelectButton selectedModel={selectedModel} />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="min-w-[280px] z-[100] bg-white border border-gray-200 shadow-xl rounded-lg p-2"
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
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-900 text-sm">
                            {model.label}
                          </span>
                          {model.badge && (
                            <span
                              className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                                model.badge === "POPULAR"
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
      <ArtifactsDialog
        accountId={accountId}
        isOpen={isArtifactsDialogOpen}
        onClose={() => setIsArtifactsDialogOpen(false)}
      />
    </>
  );
};

export const ChatLayout = ({ isSetup = false }: { isSetup?: boolean }) => {
  const [isFilesSidebarOpen, setIsFilesSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const { accountId } = useParams();

  const [showCreateAccountModal, setShowCreateAccountModal] = useState(false);
  const [forceCreateNewAccount, setForceCreateNewAccount] = useState(false);
  const [isArtifactsDialogOpen, setIsArtifactsDialogOpen] = useState(false);
  // const [openGeneralAssistantChat, setOpenGeneralAssistantChat] =
  const handleCreateAccount = () => {
    setShowCreateAccountModal(true);
  };
  const handleSessionClick = (sessionId: string) => {
    navigate(`/a/${accountId!}/s/${sessionId}`);
  };
  const handleAccountClick = (accountId: string) => {
    navigate(`/a/${accountId}`);
  };
  const handleAccountCreated = (account: Account & Base) => {
    navigate(`/a/${account.id}`);
  };

  return (
    <>
      <SubscriptionBanner />
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader>
            <ChatSidebarHeader
              onShowNewCreateAccountModal={() => {}}
              onAccountClick={handleAccountClick}
              onCreateAccount={handleCreateAccount}
            />
          </SidebarHeader>
          <SidebarContent>
            <ChatSidebarGeneralGroupContent accountId={accountId!} />
            <SidebarGroup>
              <SidebarGroupLabel>WORKSPACE</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={() => setIsArtifactsDialogOpen(true)}
                      className="w-full flex items-center gap-2"
                    >
                      <SparklesIcon /> Memories
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={() => setIsFilesSidebarOpen(true)}
                      className="w-full flex items-center gap-2"
                    >
                      <Folder className="w-4 h-4" /> Files
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <ChatSidebarSessionsGroupContent
              onSessionClick={handleSessionClick}
            />
          </SidebarContent>
          <SidebarFooter>
            <Button disabled>Invite Teammate</Button>
            <ChatSidebarUserDropdown />
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="bg-gray-50">
          <Header
            isArtifactsDialogOpen={isArtifactsDialogOpen}
            setIsArtifactsDialogOpen={setIsArtifactsDialogOpen}
          />
          <div className="flex flex-1 flex-col gap-4 bg-gray-50">
            <Outlet />
          </div>
          <FloatingChatWidget />
        </SidebarInset>
        <FilesSidebar
          isOpen={isFilesSidebarOpen}
          onClose={() => setIsFilesSidebarOpen(false)}
        />
      </SidebarProvider>
      <CreateAccountModal
        isOpen={showCreateAccountModal}
        onClose={() => setShowCreateAccountModal(false)}
        onSuccess={handleAccountCreated}
        isForced={forceCreateNewAccount}
      />
    </>
  );

  // const handleCloseGeneralAssistantChat = () => {
  //   setOpenGeneralAssistantChat(false);
  // };

  return (
    <>
      <SubscriptionBanner />
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader>
            <ChatSidebarHeader
              onShowNewCreateAccountModal={() => {}}
              onAccountClick={handleAccountClick}
              onCreateAccount={handleCreateAccount}
            />
          </SidebarHeader>
          <SidebarContent>
            <ChatSidebarGeneralGroupContent accountId={accountId!} />
            <SidebarGroup>
              <SidebarGroupLabel>WORKSPACE</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={() => setIsArtifactsDialogOpen(true)}
                      className="w-full flex items-center gap-2"
                    >
                      <SparklesIcon /> Memories
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <ChatSidebarSessionsGroupContent
              onSessionClick={handleSessionClick}
            />
          </SidebarContent>
          <SidebarFooter>
            <Button disabled>Invite Teammate</Button>
            <ChatSidebarUserDropdown />
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="bg-gray-50">
          <Header
            isArtifactsDialogOpen={isArtifactsDialogOpen}
            setIsArtifactsDialogOpen={setIsArtifactsDialogOpen}
          />
          <div className="flex flex-1 flex-col gap-4 bg-gray-50">
            <Outlet />
          </div>
          <FloatingChatWidget />
        </SidebarInset>
      </SidebarProvider>
      <CreateAccountModal
        isOpen={showCreateAccountModal}
        onClose={() => setShowCreateAccountModal(false)}
        onSuccess={handleAccountCreated}
        isForced={forceCreateNewAccount}
      />
    </>
  );
};
