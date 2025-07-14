import type { IComponent } from "@/utils/dynamic-rendering/service";

export type ComponentContextType = {
  currentComponent: IComponent | null;
  container: IComponent;
  onCurrentComponentChange: (component: IComponent | null) => void;
  onAddCurrentComponentToContainer: () => void;
  onClearContainer: () => void;
};
