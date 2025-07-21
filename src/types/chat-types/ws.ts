import type {
  CommonDataType,
  FunctionCall,
  FunctionCallOutput,
} from "./common";

export type WsEvent =
  | "agent_response"
  | "processing_session"
  | "connection_established";

export type AgentResponseDataType =
  | "agent_switch"
  | "token"
  | "done"
  | CommonDataType;

// data is found in common.ts
export type Event<TData = { type: AgentResponseDataType }> = {
  event: WsEvent;
  data: TData;
};

// ==============================
// ==== agent_response data =====
// ==============================

export type AgentResponseAgentSwitch = {
  agent: string;
  type: "agent_switch";
};

export type AgentResponseToken = Event<{
  delta: string;
  type: "token";
}>;

export type AgentResponseFunctionCall<TParsedArgs = string> = Event<
  FunctionCall<TParsedArgs>
>;

export type AgentResponseFunctionCallOutput<TParsedOutput = string> = Event<
  FunctionCallOutput<TParsedOutput>
>;
