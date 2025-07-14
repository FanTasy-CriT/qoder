import { createContext } from "react";
import type { ComponentContextType } from "./types";

export const ComponentContext = createContext<ComponentContextType | null>(
  null
);
