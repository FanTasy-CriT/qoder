import { useEffect } from "react";
import { useNavigate } from "react-router";
import { AuthDialog } from "@/features/auth/components/auth-dialog";
import { useAuth } from "@/hooks/use-auth";
import { useListAccounts } from "@/features/chat/api/list-accounts";

export const AuthPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, authState } = useAuth();
  const {
    data: accounts,
    isLoading: accountsLoading,
    error: accountsError,
  } = useListAccounts({
    queryParams: {
      query: {
        is_general_assistant_account: false,
      },
    },
    queryConfig: {
      enabled: isAuthenticated,
      retry: 3, // Retry failed requests
    },
  });

  useEffect(() => {
    console.log("AuthPage navigation effect triggered:", {
      isAuthenticated,
      accountsLoading,
      accountsError: !!accountsError,
      accountsCount: accounts?.length ?? 0,
    });

    // Don't attempt navigation if we're not authenticated
    if (!isAuthenticated) {
      console.log("Skipping navigation: not authenticated");
      return;
    }

    // Don't attempt navigation if accounts are still loading
    if (accountsLoading) {
      console.log("Skipping navigation: accounts still loading");
      return;
    }

    // Handle accounts loading error by showing dialog again
    if (accountsError) {
      console.error("Failed to load accounts:", accountsError);
      return;
    }

    // Now we can safely navigate based on accounts data
    if (accounts?.length === 0) {
      console.log("Navigating to /setup: no accounts found");
      navigate("/setup");
    } else if (accounts?.length && accounts.length > 0) {
      // Find personal workspace first, fallback to first account if no personal workspace exists
      const personalAccount = accounts.find((account) => account.is_personal);
      const targetAccountId = personalAccount?.id || accounts[0].id;
      console.log("Navigating to account:", {
        targetAccountId,
        isPersonal: !!personalAccount,
        totalAccounts: accounts.length,
      });
      navigate(`/a/${targetAccountId}`);
    }
  }, [isAuthenticated, accounts, accountsLoading, accountsError, navigate]);

  // Show loading state while authentication is being determined
  if (authState === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">
            Setting up your workspace...
          </p>
        </div>
      </div>
    );
  }

  // Show loading state while accounts are being loaded for authenticated users
  if (isAuthenticated && accountsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="">
      <AuthDialog
        isOpen={!isAuthenticated && authState === "unauthenticated"}
      />
    </div>
  );
};
