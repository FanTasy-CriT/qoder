import type {
  CommonDataType,
  FunctionCall,
  FunctionCallOutput,
  MessageOutputContent,
  SaveArtifactArguments,
  SearchArtifactArguments,
  WebSearchArguments,
} from "./common";

export type MessageDataType = CommonDataType;

export type Sender = "assistant" | "user";

export type AttachmentMetadata = {
  type: string;
  name: string | null;
  mimetype: string | null;
  size: number | null;
};

export type MessageBase<TOutput = null, TInput = MessageInput | null> = {
  id: string;
  output: TOutput;
  input: TInput;
  sender: string;
  attachments: AttachmentMetadata[];
  user_id: string;
  organization_id: string;
  assistant_id: string;
  session_id: string;
  account_id: string;
};

export type MessageInput = {
  content: string;
};

// export type MessageOutputBase = {
//   id: string;
//   status: "completed";
//   type: MessageDataType;
// };

export type MessageOutputMessage = {
  role: "assistant";
  content: MessageOutputContent[];
  id: string;
  status: "completed";
  type: MessageDataType;
};
export type MessageFunctionCall = MessageBase<FunctionCall, null>;
export type MessageFunctionCallOutput<TParsedOutput = string> = MessageBase<
  FunctionCallOutput<TParsedOutput>,
  null
>;
export type MessageFunctionCallWebSearch = MessageBase<
  FunctionCall<WebSearchArguments>,
  null
>;
export type MessageFunctionCallSaveArtifact = MessageBase<
  FunctionCall<SaveArtifactArguments>,
  null
>;
export type MessageFunctionCallSearchArtifacts = MessageBase<
  FunctionCall<SearchArtifactArguments>,
  null
>;
