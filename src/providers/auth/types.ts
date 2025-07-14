import type { User } from "@/types/models";
import type { AuthTokens } from "@/types/api";

export type AuthUserContext = {
  user: User | null;
  accessToken: string | null;
  apiKey: string | null;
  accountId: string | null;
  sessionId: string | null;
  authState: "loading" | "authenticated" | "unauthenticated";
  handleSetAuthTokens: (tokens: AuthTokens | null) => void;
  handleSaveAuthTokens: (tokens: AuthTokens | null) => void;
  handleSetUser: (user: User | null) => void;
  logout: () => void;
  isAuthenticated: boolean;
};
