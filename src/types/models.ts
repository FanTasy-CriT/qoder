export type Base = {
  id: string;
  created_at: string;
};

export type FileMetadata = {
  file_id: string;
  filename: string;
  content_type: string;
  size: number;
  upload_date: string;
};

export type Account = {
  name: string;
  description: string | null;
  vector_store_id: string | null;
  files: FileMetadata[];
  organization_id: string;
  user_id: string;
  is_personal: boolean;
};

export type Artifact = {
  type: string;
  title: string;
  is_parent: boolean;
  body: string;
  origin_type: "User" | "llm";

  user_id: string | null;
  organization_id: string | null;
  session_id: string | null;
  parent_id: string | null;
  artifact_id: string | null;
  assistant_id: string | null;

  account_id: string | null;
  is_organization_scoped?: boolean;
};

export type Organization = {
  name: string;
  description: string;
  domain: string | null;
  is_personal: boolean;
  updated_at: string;
  owner_id: string;
  member_count: number;
};

export type ToolType = "internal" | "external";

export type AssistantTool = {
  name: string;
  type: ToolType;
};

export type AssistantToolConfig = {
  tools?: AssistantTool[];
  vector_store_ids: string[] | null;
};

export type Assistant = {
  name: string;
  internal_name: string;
  description: string;
  category: string;
  tool_config: AssistantToolConfig;
  testing: boolean;
  version: string;
  developer_prompt: string;
  model: string;
};

export type Opportunity = {
  name: string;
  amount: number;
  stage: string;
  organization_id: string;
  account_id: string;
  user_id: string;
};

export type Contact = {
  email: string;
  first_name: string;
  last_name: string | null;
  title: string | null;

  organization_id: string;
  account_id: string;
  user_id: string;
};

export type SenderType = "assistant" | "user";

export type AttachmentMetadata = {
  type: string;
  name: string | null;
  mimetype: string | null;
  size: number | null;
};

export type InputMessageSchema = {
  content: string;
};

export type MessageOutputBase = {
  id: string;
  type: MessageOutputType;
  status: "completed";
  [key: string]: unknown;
};

// TODO: Rename to Message
export type MessageOutputType =
  | "message"
  | "function_call"
  | "function_call_output";

export type MessageOutputWebSearchCallType = {
  type: "web_search_call";
  action: {
    type: "search";
    query: string;
  };
} & MessageOutputBase;

export type MessageOutputFunctionCallType = {
  type: "function_call";
  arguments: string;
  call_id: string;
  status: "completed";
  name: string;
} & MessageOutputBase;

export type MessageOutputFunctionCallOutputType = {
  type: "function_call_output";
  call_id: string;
  output: string;
} & MessageOutputBase;

// VERIFIED as of 07/20/2025
export type MessageOutputFunctionCallWebSearch = {
  arguments: string;
  call_id: string;
  name: "web_search";
  type: "function_call";
  id: string;
  status: "completed";
};

// VERIFIED as of 07/20/2025
export type MessageOutputFunctionCallOutput = {
  call_id: string;
  output: string;
  type: "function_call_output";
};

export type MessageOutputFileSearchCallType = {
  type: "file_search_call";
  results: {
    attributes: Record<string, unknown>;
    file_id: string;
    filename: string;
    score: string;
    text: string;
  }[];
} & MessageOutputBase;

export type MessageOutputMessageType = {
  role: "assistant";
  content: MessageOutputContent[];
  type: "message";
} & MessageOutputBase;

export type MessageOutputContent = {
  type: "output_text";
  text: string;
  annotations: {
    end_index: number;
    start_index: number;
    title: string;
    type: string;
    url: string;
  }[];
  logprops: unknown[];
};

export type Message<TMessageOutput = MessageOutputBase> = {
  output: TMessageOutput | null;
  input: InputMessageSchema | null;
  sender: SenderType;
  attachments: AttachmentMetadata[];
  user_id: string;
  organization_id: string;
  assistant_id: string;
  session_id: string;
  account_id: string;
};

export type User = {
  email: string;
  role: string;
  organization: string;
  profile: Profile;
};

export type Profile = {
  first_name: string;
  last_name: string;
  nickname: string;
  gender: string | null;
  birth_date: string | null;
  bio: string | null;
  interests: string[] | null;
  location: string | null;
  occupation: string | null;
  personality_traits: string[] | null;
  communication_style: string | null;
  goals: string[] | null;
  preferences: Record<string, unknown> | null;
  assistant_notes: Record<string, unknown> | null;
  favorite_assistants: string[] | null;
  linkedin_url: string | null;
  linkedin_summary: string | null;
};

export type Session = {
  title: string;
  summary: string | null;
  user_id: string;
  organization_id: string;
  assistant_id: string;
  account_id: string;
  assistant: Assistant | null;
};
