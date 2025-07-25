import { createContext, useState, useMemo, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ACCESS_TOKEN_KEY, API_KEY } from "@/utils/vars";
import { useUser } from "@/libs/auth";
import type { AuthTokens } from "@/types/api";
import type { User } from "@/types/models";
import { useListAccounts } from "@/features/chat/api/list-accounts";
import { useListSessions } from "@/features/chat/api/list-sessions";

type AuthUserContext = {
  user: User | null;
  accessToken: string | null;
  apiKey: string | null;
  // accountId: string | null;
  // sessionId: string | null;
  authState: "loading" | "authenticated" | "unauthenticated";
  handleSetAuthTokens: (tokens: AuthTokens | null) => void;
  handleSaveAuthTokens: (tokens: AuthTokens | null) => void;
  handleSetUser: (user: User | null) => void;
  logout: () => void;
  isAuthenticated: boolean;
};

export const AuthContext = createContext<AuthUserContext | undefined>(
  undefined
);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const queryClient = useQueryClient();

  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    localStorage.getItem(ACCESS_TOKEN_KEY)
  );
  const [apiKey, setApiKey] = useState<string | null>(() =>
    localStorage.getItem(API_KEY)
  );
  const [authState, setAuthState] = useState<
    "loading" | "authenticated" | "unauthenticated"
  >("loading");

  const { data, status } = useUser(accessToken);

  const handleSetAuthTokens = (tokens: AuthTokens | null) => {
    if (tokens) {
      setAccessToken(tokens.access_token);
      setApiKey(tokens.api_key);
    } else {
      setAccessToken(null);
      setApiKey(null);
    }
  };

  const handleSaveAuthTokens = (tokens: AuthTokens | null) => {
    if (tokens) {
      localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access_token);
      localStorage.setItem(API_KEY, tokens.api_key);
    } else {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(API_KEY);
    }
  };

  const handleSetUser = (user: User | null) => {
    setUser(user);
  };

  // invalidate user query if we have tokens on mount
  useEffect(() => {
    if (accessToken && apiKey) {
      queryClient.invalidateQueries({ queryKey: ["user"] });
    }
  }, []);

  // set auth state based on the status of the user query and tokens
  useEffect(() => {
    console.log("Auth state effect triggered:", {
      accessToken: !!accessToken,
      apiKey: !!apiKey,
      status,
      hasData: !!data,
    });

    // If no tokens, set unauthenticated
    if (!accessToken || !apiKey) {
      console.log("Setting auth state to unauthenticated: no tokens");
      setAuthState("unauthenticated");
      return;
    }

    // If we have tokens, check query status
    if (status === "pending") {
      console.log("Setting auth state to loading: query pending");
      setAuthState("loading");
    } else if (status === "success") {
      if (data) {
        console.log("Setting auth state to authenticated: user data received");
        setUser(data);
        setAuthState("authenticated");
      } else {
        console.log("Setting auth state to unauthenticated: no user data");
        setAuthState("unauthenticated");
      }
    } else if (status === "error") {
      console.log("Setting auth state to unauthenticated: query error");
      setAuthState("unauthenticated");
    }
  }, [status, accessToken, apiKey, data]);

  const logout = () => {
    setUser(null);
    handleSetAuthTokens(null);
    handleSaveAuthTokens(null);

    // Clear all React Query cache to prevent state contamination between users
    queryClient.clear();

    // Clear general assistant state
    // setAccountId(null);
    // setSessionId(null);
  };

  // // general assistant details
  // const [sessionId, setSessionId] = useState<string | null>(null);

  // const [accountId, setAccountId] = useState<string | null>(null);

  // const accountData = useListAccounts({
  //   queryParams: {
  //     query: {
  //       is_general_assistant_account: true,
  //     },
  //   },
  // });

  // useEffect(() => {
  //   if (accountData.isFetching) return;
  //   if (accountData.data && accountData.data.length > 0) {
  //     setAccountId(accountData.data[0].id);
  //     // localStorage.setItem(GA_ACCOUNT_ID, accountData.data[0].id);
  //   }
  // }, [accountData]);

  // const sessionData = useListSessions({
  //   queryParams: {
  //     query: {
  //       account_id: accountId!,
  //     },
  //   },
  //   queryConfig: {
  //     enabled: !!accountId,
  //   },
  // });

  // useEffect(() => {
  //   if (!accountId) return;
  //   if (sessionData.isFetching) return;
  //   if (!sessionData.data) return;
  //   if (sessionData.data?.length > 0) {
  //     setSessionId(sessionData.data[0].id);
  //     // localStorage.setItem(GA_SESSION_ID, sessionData.data[0].id);
  //   }
  // }, [accountId, sessionData]);

  const authValues = useMemo(
    () => ({
      user,
      accessToken,
      apiKey,
      authState,
      // sessionId,
      // accountId,
      handleSetAuthTokens,
      handleSaveAuthTokens,
      handleSetUser,
      logout,
      isAuthenticated: !!user && !!accessToken && !!apiKey,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, accessToken, apiKey, authState]
  );

  return (
    <AuthContext.Provider value={authValues}>{children}</AuthContext.Provider>
  );
};
