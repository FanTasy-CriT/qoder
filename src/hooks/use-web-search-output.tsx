import * as React from "react";

import { WebSearchOutputContext } from "@/providers/web-search-output";

export const useWebSearchOutput = () => {
  const context = React.useContext(WebSearchOutputContext);
  if (!context) {
    throw new Error(
      "useWebSearchOutputContext must be used within a ComponentProvider"
    );
  }
  return context;
};
