import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { AuthDialog } from "@/features/auth/components/auth-dialog";
import { useAuth } from "@/hooks/use-auth";

import { useListUserOrganizations } from "@/features/chat/api/list-user-organization";
import { useListOrganizationAccounts } from "@/features/chat/api/list-organization-accounts";

export const AuthPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, authState } = useAuth();
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<
    string | null
  >(null);
  const {
    data: organizations,
    isLoading: organizationsLoading,
    error: organizationsError,
  } = useListUserOrganizations({
    queryConfig: {
      enabled: isAuthenticated,
    },
  });

  const {
    data: accounts,
    isLoading: accountsLoading,
    error: accountsError,
  } = useListOrganizationAccounts({
    queryParams: {
      organizationId: selectedOrganizationId!,
    },
    queryConfig: {
      enabled: selectedOrganizationId !== null,
      retry: 3, // Retry failed requests
    },
  });

  useEffect(() => {
    // Don't attempt navigation if we're not authenticated
    if (!isAuthenticated) {
      console.log("Skipping navigation: not authenticated");
      return;
    }

    // Don't attempt navigation if organizations are still loading
    if (organizationsLoading) {
      console.log("Skipping navigation: organizations still loading");
      return;
    }

    // Handle organizations loading error
    if (organizationsError) {
      console.error("Failed to load organization:", organizationsError);
      return;
    }

    // Set selected organization ID when organizations are loaded
    if (organizations && organizations.length > 0 && !selectedOrganizationId) {
      console.log("searching for personal organization...");
      const personalOrganization = organizations.find(
        (organization) => organization.is_personal
      );
      if (personalOrganization) {
        console.log(
          "personal organization found, setting selected organization..."
        );
        setSelectedOrganizationId(personalOrganization.id);
      } else {
        console.log(
          "no personal organization found, using first organization..."
        );
        setSelectedOrganizationId(organizations[0]?.id);
      }
    }
  }, [
    isAuthenticated,
    authState,
    organizations,
    organizationsLoading,
    organizationsError,
    selectedOrganizationId,
  ]);

  useEffect(() => {
    // Only proceed if we have a selected organization
    if (!selectedOrganizationId) {
      console.log("No selected organization, skipping accounts navigation...");
      return;
    }

    // Wait for accounts to finish loading
    if (accountsLoading) {
      console.log("accounts still loading, waiting...");
      return;
    }

    // Handle accounts loading error
    if (accountsError) {
      console.error("Failed to load accounts:", accountsError);
      return;
    }

    // Navigate based on accounts data
    if (accounts && accounts.length > 0) {
      console.log("accounts found, navigating to first account...");
      navigate(`/o/${selectedOrganizationId}/a/${accounts[0].id}`);
    } else if (accounts && accounts.length === 0) {
      console.log("no accounts found, navigating to setup...");
      navigate("/setup");
    }
  }, [
    selectedOrganizationId,
    accountsLoading,
    accounts,
    accountsError,
    navigate,
  ]);

  // Show loading state while authentication is being determined
  if (authState === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">
            Setting up your organization...
          </p>
        </div>
      </div>
    );
  }

  // Show loading state while accounts are being loaded for authenticated users
  if (isAuthenticated && organizationsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">
            Loading your organization...
          </p>
        </div>
      </div>
    );
  }

  if (isAuthenticated && organizations && accountsLoading) {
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
