import React from 'react';

type StreamingContextValue = {
  isStreaming: boolean;
  setIsStreaming: (v: boolean) => void;
};

const StreamingContext = React.createContext<StreamingContextValue | null>(null);

export const StreamingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isStreaming, setIsStreaming] = React.useState(false);
  return (
    <StreamingContext.Provider value={{ isStreaming, setIsStreaming }}>
      {children}
    </StreamingContext.Provider>
  );
};

export const useStreaming = () => {
  const ctx = React.useContext(StreamingContext);
  if (!ctx) throw new Error('useStreaming must be used within StreamingProvider');
  return ctx;
};

export const useConfirmNavigation = () => {
  const { isStreaming } = useStreaming();
  return async (): Promise<boolean> => {
    if (!isStreaming) return true;
    return window.confirm('A chat is currently generating. Are you sure you want to leave this page?');
  };
};

export default StreamingContext;
