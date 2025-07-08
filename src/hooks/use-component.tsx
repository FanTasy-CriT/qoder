import * as React from "react";

import { ComponentContext } from "@/providers/component";

export const useComponent = () => {
  const context = React.useContext(ComponentContext);
  if (!context) {
    throw new Error("useComponent must be used within a ComponentProvider");
  }
  return context;
};
