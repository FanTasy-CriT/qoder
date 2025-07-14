import type { IComponent } from "@/utils/dynamic-rendering/service";
import React, { createContext, useState, useMemo } from "react";

export type ComponentContextType = {
  currentComponent: IComponent | null;
  container: IComponent;
  onCurrentComponentChange: (component: IComponent | null) => void;
  onAddCurrentComponentToContainer: () => void;
  onClearContainer: () => void;
};

export const ComponentContext = createContext<ComponentContextType | null>(
  null
);

export const ComponentProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [currentComponent, setCurrentComponent] = useState<IComponent | null>(
    null
  );
  // const currentComponent = useRef<IComponent | null>(null);

  const [containerHeight, setContainerHeight] = useState<string | null>(null);
  const [container, setContainer] = useState<IComponent>({
    type: "Container",
    data: {
      id: "chat-container",
      className: containerHeight ? containerHeight : "",
      items: [],
    },
  });

  const contextValue = useMemo<ComponentContextType>(
    () => ({
      currentComponent: currentComponent,
      container,
      onChangeContainerHeight: (height: string | null) => {
        setContainerHeight(height);
      },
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
