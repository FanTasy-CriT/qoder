import type { IComponent } from "@/utils/dynamic-rendering/service";
import React, { createContext, useState, useMemo } from "react";

export type ComponentContextType = {
  currentComponent: IComponent | null;
  container: IComponent;
  webSearchContainer: IComponent;
  onCurrentComponentChange: (component: IComponent | null) => void;
  onToolCallComponentChange: (component: IComponent) => void;
  onAddCurrentComponentToContainer: (component: IComponent | null) => void;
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

  // Temporarily store function call results here, if done, push to container
  const [webSearchContainer, setWebSearchContainer] = useState<IComponent>({
    type: "Container",
    data: {
      id: "tool-call-container",
      items: [
        {
          type: "Container",
          data: {
            id: "tool-call-search-container",
            items: [],
          },
        },
      ],
    },
  });

  const handleBuildToolCallContainer = (toolCallComponent: IComponent) => {
    setWebSearchContainer((prev) => {
      return {
        ...prev,
        data: {
          ...prev.data,
          items: [...(prev.data.items || []), toolCallComponent],
        },
      };
    });
  };

  const contextValue = useMemo<ComponentContextType>(
    () => ({
      currentComponent: currentComponent,
      container,
      webSearchContainer,
      onChangeContainerHeight: (height: string | null) => {
        setContainerHeight(height);
      },
      onCurrentComponentChange: (component: IComponent | null) => {
        setCurrentComponent(component);
      },
      onAddCurrentComponentToContainer: (component: IComponent | null) => {
        if (component) {
          setContainer((prev) => {
            return {
              ...prev,
              data: {
                ...prev.data,
                items: [...(prev.data.items || []), component],
              },
            };
          });

          return;
        } else {
          if (!currentComponent) return;
          setContainer((prev) => {
            return {
              ...prev,
              data: {
                ...prev.data,
                items: [...(prev.data.items || []), currentComponent],
              },
            };
          });
          setCurrentComponent(null);
        }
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
      onToolCallComponentChange: handleBuildToolCallContainer,
    }),
    [currentComponent, container, webSearchContainer]
  );

  return (
    <ComponentContext.Provider value={contextValue}>
      {children}
    </ComponentContext.Provider>
  );
};
