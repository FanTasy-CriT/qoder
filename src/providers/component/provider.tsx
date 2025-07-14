import { useMemo, useState } from "react";

import type { IComponent } from "@/utils/dynamic-rendering/service";
import type { ComponentContextType } from "./types";
import { ComponentContext } from "./context";

export const ComponentProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [currentComponent, setCurrentComponent] = useState<IComponent | null>(
    null
  );
  const [container, setContainer] = useState<IComponent>({
    type: "Container",
    data: {
      id: "chat-container",
      items: [],
    },
  });

  const contextValue = useMemo<ComponentContextType>(
    () => ({
      currentComponent,
      container,
      onCurrentComponentChange: (component: IComponent | null) => {
        setCurrentComponent(component);
      },
      onAddCurrentComponentToContainer: () => {
        setContainer((prev) => {
          if (!currentComponent) return prev;
          return {
            ...prev,
            data: {
              ...prev.data,
              items: [...(prev.data.items || []), currentComponent],
            },
          };
        });
        setCurrentComponent(null);
      },
      onClearContainer: () => {
        setContainer((prev) => {
          return {
            ...prev,
            data: {
              ...prev.data,
              items: [],
            },
          };
        });
      },
    }),
    [currentComponent, container]
  );

  return (
    <ComponentContext.Provider value={contextValue}>
      {children}
    </ComponentContext.Provider>
  );
};
