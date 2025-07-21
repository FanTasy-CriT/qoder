export type CommonDataType =
  | "function_call"
  | "function_call_output"
  | "message";

export type FunctionCallNames =
  | "web_search"
  | "search_artifacts"
  | "save_artifact";

// =========================================
// same as message & event
export type MessageOutputContent = {
  annotations: [];
  logprobs: [];
  text: string;
  type: "output_text";
};
// same as message & event
export type MessageOutput = {
  content: MessageOutputContent[];
  id: string;
  role: "assistant";
  status: "completed";
  type: "message";
};
// ==========================================

// =====================================

// same as message & event
export type FunctionCall<TArgs = string> = {
  arguments: TArgs;
  call_id: string;
  id: string;
  name: FunctionCallNames;
  status: "completed";
  type: "function_call";
};

// same as message & event
export type FunctionCallOutput<TOutput = string> = {
  call_id: string;
  output: TOutput;
  type: "function_call_output";
};

// ==========================================
// === function call and function call output
// === parsed arguments / output schemas
// ==========================================

// save artifact function_call arguments
export type SaveArtifactArguments = {
  artifact_type: string;
  title: string;
  body: string;
};
// save artifact function_call_output
export type SaveArtifactOutput = {
  id: string;
};

// web search function_call arguments
export type WebSearchArguments = {
  search_term: string;
  num_results: number;
  country: string;
  language: string;
};

// web search function_call_output
// =====================================
export type WebSearchOutputResults = {
  title: string;
  url: string;
  description: string;
  domain: string;
  position: number;
};
export type WebSearchOutput = {
  total_results: number;
  results: WebSearchOutputResults[];
};
// =====================================

// search artifact function_call arguments
export type SearchArtifactArguments = {
  query: string;
};
// TODO:
// search artifact function_call_output
export type SearchArtifactOutput = {
  id: string;
  title: string;
  body: string;
  type: string;
};
