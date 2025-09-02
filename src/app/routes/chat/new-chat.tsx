import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { useConfirmNavigation } from "@/providers/streaming";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Star,
  Search,
  FileText,
  TrendingUp,
  PenTool,
  Phone,
  BarChart3,
  Calendar,
  Sparkles,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  useListAssistants,
  type ListAssistantsResponse,
} from "@/features/chat/api/list-assistants";

import { useListAssistantCategories } from "@/features/chat/api/list-assistant-categories";
import { useCreateOrganizationAccountSession } from "@/features/chat/api/create-organization-account-session";
import { useListSessions } from "@/features/chat/api/list-sessions";
import { useFavoriteAssistant } from "@/features/chat/api/favorite-assistant";

import { cn } from "@/utils/cn";
import { capitalize } from "@/utils/capitalize";
import { generateIncrementalSessionName } from "@/utils/generate-session-name";

import { useAuth } from "@/hooks/use-auth";
import { useUpdateProfile } from "@/features/profile/api/profile";

const CustomTabsTrigger = ({
  value,
  onClick,
  icon,
}: {
  value: string;
  onClick: () => void;
  icon?: React.ReactNode;
}) => {
  return (
    <TabsTrigger
      value={value}
      className="h-10 text-base whitespace-nowrap px-3 inline-flex items-center justify-center"
      onClick={onClick}
    >
      {icon}
      <span className="truncate max-w-[160px]">{capitalize(value)}</span>
    </TabsTrigger>
  );
};

/**
 * Returns the appropriate icon component for an assistant based on its internal_name.
 *
 * @param internal_name - The internal identifier for the assistant
 * @returns The corresponding Lucide React icon component
 */
const getIconForAssistant = (internal_name: string) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const iconMap: Record<string, any> = {
    new_client_research_prep: Search,
    new_client_account_plan: FileText,
    lookalike_leads: TrendingUp,
    social_media_writer: PenTool,
    sales_call_prep: Phone,
    annual_report_summarizer: BarChart3,
    meetings_made_easy: Calendar,
  };

  return iconMap[internal_name] || Sparkles; // Default to Sparkles if no match
};

export const LoadingAssistantCard = () => {
  return <Skeleton className="h-[120px] w-full bg-gray-200" />;
};

export const AssistantCard = ({
  assistant,
  handleClick,
  isCreating,
}: {
  assistant: ListAssistantsResponse;
  handleClick: (id: string) => void;
  isCreating?: boolean;
}) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const currentFavorites = user?.profile.favorite_assistants ?? [];
  const isCurrentlyFavorited = currentFavorites.includes(assistant.id);

  const favoriteAssistant = useFavoriteAssistant({
    mutationConfig: {
      onError: () => {},
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ["user"],
        });
      },
    },
  });

  const toggleFavoriteAssistant = () => {
    const updatedFavorites = isCurrentlyFavorited
      ? currentFavorites.filter((id) => id !== assistant.id) // Remove if exists
      : [...currentFavorites, assistant.id]; // Add if doesn't exist

    favoriteAssistant.mutate({
      favorite_assistants: updatedFavorites,
    });
  };

  const IconComponent = getIconForAssistant(assistant.internal_name);

  return (
    <Card
      className={cn(
        "bg-white hover:bg-gray-50 border border-gray-200 rounded-2xl shadow-sm transition-all duration-200 hover:shadow-md hover:cursor-pointer relative",
        isCreating && "opacity-75 pointer-events-none"
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-3 right-3 z-10"
        onClick={toggleFavoriteAssistant}
        disabled={isCreating}
      >
        <Star
          className={cn("", isCurrentlyFavorited && "text-yellow-500")}
          fill={isCurrentlyFavorited ? "yellow" : "none"}
        />
      </Button>
      <CardAction onClick={() => !isCreating && handleClick(assistant.id)}>
        <CardContent className="pr-14">
          <div className="flex flex-row items-center gap-4">
            <div className="flex-shrink-0 w-15 h-15 bg-gray-100 rounded-xl flex items-center justify-center">
              {isCreating ? (
                <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
              ) : (
                <IconComponent className="w-6 h-6 text-gray-600" />
              )}
            </div>
            <div className="flex flex-col text-left gap-2">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                {assistant.name}
                {isCreating && (
                  <span className="text-sm font-normal text-blue-600">
                    Starting...
                  </span>
                )}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {assistant.description}
              </p>
            </div>
          </div>
        </CardContent>
      </CardAction>
    </Card>
  );
};

export const NewChatV2 = () => {
  const navigate = useNavigate();
  const { organizationId, accountId } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { mutate: updateProfile } = useUpdateProfile();
  const confirmNavigation = useConfirmNavigation();

  // Initialize default to favorites from user profile or default to false
  const [defaultToFavorites, setDefaultToFavorites] = useState<boolean>(() => {
    if (user?.profile?.preferences?.defaultToFavorites !== undefined) {
      return user.profile.preferences.defaultToFavorites as boolean;
    }
    return false; // Default to false for old accounts
  });

  const [selectedCategory, setSelectedCategory] = useState<
    string | "all" | "favorites"
  >("all");

  // Track which assistant is being created for loading state
  const [creatingAssistantId, setCreatingAssistantId] = useState<string | null>(
    null
  );

  // Set initial category based on default to favorites preference
  useEffect(() => {
    if (defaultToFavorites) {
      setSelectedCategory("favorites");
    }
  }, [defaultToFavorites]);

  // Handle scroll arrows visibility and functionality
  useEffect(() => {
    const scrollContainer = document.getElementById('scroll-container');
    const tabsList = document.getElementById('tabs-list');
    const scrollLeft = document.getElementById('scroll-left');
    const scrollRight = document.getElementById('scroll-right');

    if (!scrollContainer || !tabsList || !scrollLeft || !scrollRight) return;

    const updateArrowsVisibility = () => {
      const { scrollLeft: left, scrollWidth, clientWidth } = tabsList;
      const scrollPosition = left + clientWidth;
      
      // Show/hide left arrow
      if (left > 0) {
        scrollLeft.classList.add('visible');
      } else {
        scrollLeft.classList.remove('visible');
      }
      
      // Show/hide right arrow
      if (scrollPosition < scrollWidth) {
        scrollRight.classList.add('visible');
      } else {
        scrollRight.classList.remove('visible');
      }
    };

    const scrollTabs = (direction: 'left' | 'right') => {
      if (!tabsList) return;
      
      const scrollAmount = 200;
      const newScrollPosition = tabsList.scrollLeft + (direction === 'left' ? -scrollAmount : scrollAmount);
      
      tabsList.scrollTo({
        left: newScrollPosition,
        behavior: 'smooth'
      });
    };

    // Initial check
    updateArrowsVisibility();

    // Add event listeners
    tabsList.addEventListener('scroll', updateArrowsVisibility);
    window.addEventListener('resize', updateArrowsVisibility);
    
    // Add click handlers for arrows
    scrollLeft.addEventListener('click', () => scrollTabs('left'));
    scrollRight.addEventListener('click', () => scrollTabs('right'));

    // Cleanup
    return () => {
      tabsList.removeEventListener('scroll', updateArrowsVisibility);
      window.removeEventListener('resize', updateArrowsVisibility);
      scrollLeft.removeEventListener('click', () => scrollTabs('left'));
      scrollRight.removeEventListener('click', () => scrollTabs('right'));
    };
  }, []);

  // Update the default to favorites preference in user profile
  const toggleDefaultToFavorites = () => {
    const newDefault = !defaultToFavorites;
    setDefaultToFavorites(newDefault);
    
    // Update user profile with the new preference
    updateProfile({
      preferences: {
        ...(user?.profile?.preferences || {}),
        defaultToFavorites: newDefault,
      },
    }, {
      onSuccess: () => {
        // Update local state and selected category
        if (newDefault) {
          setSelectedCategory("favorites");
        } else {
          setSelectedCategory("all");
        }
        
        // Update the user data in the query cache
        queryClient.setQueryData(["user"], (oldUser: any) => {
          if (!oldUser) return oldUser;
          return {
            ...oldUser,
            profile: {
              ...oldUser.profile,
              preferences: {
                ...(oldUser.profile?.preferences || {}),
                defaultToFavorites: newDefault,
              },
            },
          };
        });
      },
    });
  };

  const { data: categories } = useListAssistantCategories({});
  const { data: assistants, isLoading } = useListAssistants({
    queryParams: {
      query: {
        category: selectedCategory === "all" ? undefined : selectedCategory,
        ids:
          selectedCategory === "favorites"
            ? user?.profile.favorite_assistants ?? ["empty"]
            : undefined,
      },
    },
  });

  // Get existing sessions for incremental naming
  const { data: existingSessions } = useListSessions({
    queryParams: {
      query: {
        account_id: accountId!,
      },
    },
    queryConfig: {
      enabled: !!accountId,
    },
  });

  const createSession = useCreateOrganizationAccountSession({
    mutationConfig: {
      onError: () => {
        setCreatingAssistantId(null);
      },
      onSuccess: (data: any) => {
        setCreatingAssistantId(null);
        // Replace the current route with the real session ID (confirm if streaming)
        (async () => {
          const ok = await confirmNavigation();
          if (ok) {
            navigate(`/o/${organizationId}/a/${accountId}/s/${data.id}`, {
              replace: true,
            });
          } else {
            // If user cancelled, reset route to account page
            navigate(`/o/${organizationId}/a/${accountId}`, { replace: true });
          }
        })();
      },
    },
  });

  const handleSelectAssistant = (assistantId: string) => {
    // Set loading state for this assistant
    setCreatingAssistantId(assistantId);

    // Generate a temporary session ID for optimistic navigation
    const tempSessionId = `temp-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    // Navigate immediately for instant feedback, but confirm if streaming
    (async () => {
      const ok = await confirmNavigation();
      if (ok) {
        navigate(
          `/o/${organizationId}/a/${accountId}/s/${tempSessionId}?assistant_id=${assistantId}&temp=true`
        );
      }
    })();

    // Generate incremental session name
    const sessionTitle = generateIncrementalSessionName(
      "New Session",
      existingSessions || []
    );

    // Create session in background
    createSession.mutate({
      data: {
        title: sessionTitle,
        summary: "",
        assistant_id: assistantId,
      },
      params: {
        query: {
          organizationId: organizationId!,
          accountId: accountId!,
        },
      },
    });
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="flex-1 overflow-auto px-4 py-6">
        <div className="max-w-4xl mx-auto text-center">
          {/* Welcome Section */}
          <div className="mb-8">
            <div className="flex justify-end mb-2">
              {/* Default to favorites toggle - Top right */}
              <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg shadow-sm">
                <span className="text-sm text-gray-700 whitespace-nowrap">Default to Favorites</span>
                <button
                  onClick={toggleDefaultToFavorites}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
                    defaultToFavorites ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                  aria-label={defaultToFavorites ? "Show all assistants" : "Show favorite assistants only"}
                >
                  <span
                    className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                      defaultToFavorites ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
            <h1 className="text-5xl font-mabry-pro-bold text-center mb-4">Hi! I'm Journey AI</h1>
            <p className="text-2xl font-mabry-pro-regular text-gray-600 max-w-3xl mx-auto">
              Your AI-powered assistant for automating sales tasks, enriching
              leads, and optimizing customer success.
            </p>
          </div>

          {/* Assistant Selection Tabs */}
          <div className="mb-8">
            <style>
              {`
                .scrollbar-hide::-webkit-scrollbar {
                  display: none;
                }
                .scrollbar-hide {
                  -ms-overflow-style: none;
                  scrollbar-width: none;
                }
                .scroll-arrow {
                  position: absolute;
                  top: 0;
                  bottom: 0;
                  width: 30px;
                  background: rgba(255, 255, 255, 0.8);
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  cursor: pointer;
                  z-index: 10;
                  opacity: 0;
                  transition: opacity 0.2s ease;
                }
                .scroll-arrow.left {
                  left: 0;
                  border-radius: 0 4px 4px 0;
                }
                .scroll-arrow.right {
                  right: 0;
                  border-radius: 4px 0 0 4px;
                }
                .scroll-arrow.visible {
                  opacity: 1;
                }
                .scroll-container:hover .scroll-arrow {
                  opacity: 1;
                }
                .scroll-container:hover .scroll-arrow.visible {
                  opacity: 1;
                }
              `}
            </style>
            <div className="flex w-full flex-col gap-6 relative scroll-container" id="scroll-container">
              <div className="scroll-arrow left" id="scroll-left">
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </div>
              <div className="scroll-arrow right" id="scroll-right">
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </div>
              <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
                <TabsList className="h-12 overflow-x-auto overflow-y-hidden scrollbar-hide relative whitespace-nowrap flex-nowrap w-full" id="tabs-list">
                  <CustomTabsTrigger
                    value="all"
                    onClick={() => setSelectedCategory("all")}
                  />
                  <CustomTabsTrigger
                    value="favorites"
                    onClick={() => setSelectedCategory("favorites")}
                    icon={<Star className="text-yellow-500" fill="yellow" />}
                  />
                  {categories?.assistant_categories.map((category) => (
                    <CustomTabsTrigger
                      key={category}
                      value={capitalize(category)}
                      onClick={() => setSelectedCategory(capitalize(category))}
                    />
                  ))}
                </TabsList>
              </Tabs>
            </div>
          </div>
          {/* Assistant Cards Grid */}
          <div className="grid gap-4 md:grid-cols-2 max-w-4xl mx-auto transition-all duration-300 ease-in-out">
            {isLoading ? (
              <div className="contents animate-in fade-in fade-out duration-1000">
                <LoadingAssistantCard />
                <LoadingAssistantCard />
                <LoadingAssistantCard />
                <LoadingAssistantCard />
              </div>
            ) : assistants && assistants?.length === 0 ? (
              <div className="col-span-2 py-12 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-gray-400 text-lg mb-2">🤖</div>
                <p className="text-gray-600 font-medium">
                  No assistants found in this category
                </p>
              </div>
            ) : (
              assistants?.map((assistant) => (
                <AssistantCard
                  key={assistant.id}
                  assistant={assistant}
                  handleClick={handleSelectAssistant}
                  isCreating={creatingAssistantId === assistant.id}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
