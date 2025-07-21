import { createContext } from "react";
import type { AlertProviderTypes } from "./types";

export const AlertContext = createContext<AlertProviderTypes | null>(null);
