import { createContext } from "react";
import type { AuthUserContext } from "./types";

export const AuthContext = createContext<AuthUserContext | undefined>(
  undefined
);
