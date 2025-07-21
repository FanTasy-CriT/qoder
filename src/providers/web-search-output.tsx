import type {
  AgentResponseFunctionCallEventWebSearchArguments,
  AgentResponseFunctionCallWebSearchOutput,
} from "@/types/api";
import { createContext, useMemo, useState } from "react";

export type WebSearchOutputType = {
  queries: AgentResponseFunctionCallEventWebSearchArguments[] | null;
  queryResults: AgentResponseFunctionCallWebSearchOutput[] | null;
  handleSetQueries: (
    query: AgentResponseFunctionCallEventWebSearchArguments
  ) => void;
  handleSetQueryResults: (
    queryResult: AgentResponseFunctionCallWebSearchOutput
  ) => void;
  handleClearQueryResults: () => void;
  handleClearQueries: () => void;
};

export const WebSearchOutputContext = createContext<WebSearchOutputType | null>(
  null
);

export const WebSearchOutput = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [queries, setQueries] = useState<
    AgentResponseFunctionCallEventWebSearchArguments[] | null
  >(null);
  const [queryResults, setQueryResults] = useState<
    AgentResponseFunctionCallWebSearchOutput[] | null
  >(null);

  const handleSetQueries = (
    query: AgentResponseFunctionCallEventWebSearchArguments
  ) => {
    setQueries((prev) => {
      return [...(prev ?? []), query];
    });
  };

  const handleSetQueryResults = (
    queryResult: AgentResponseFunctionCallWebSearchOutput
  ) => {
    setQueryResults((prev) => {
      return [...(prev ?? []), queryResult];
    });
  };

  const handleClearQueryResults = () => {
    setQueryResults(() => null);
  };

  const handleClearQueries = () => {
    setQueries(() => []);
  };

  const values = useMemo(
    () => ({
      queries,
      queryResults,
      handleSetQueries,
      handleSetQueryResults,
      handleClearQueries,
      handleClearQueryResults,
    }),
    [queries, queryResults]
  );

  return (
    <WebSearchOutputContext.Provider value={values}>
      {children}
    </WebSearchOutputContext.Provider>
  );
};
