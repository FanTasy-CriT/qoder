import type { EventDataType } from "@/types/api";
import {
  BetweenHorizonalStart,
  Brain,
  BrainCircuit,
  CircleUserRound,
  FileSearch2,
  Folder,
  Folders,
  GalleryVertical,
  GalleryVerticalEnd,
  Globe,
  LogOut,
  MessageCircle,
  MessageCirclePlus,
  Save,
  Search,
  StretchHorizontal,
  UserPlus,
} from "lucide-react";

export const ACCESS_TOKEN_KEY = "journey_ai_access_token";
export const API_KEY = "journey_ai_api_key";
export const GA_SESSION_ID = "journey_ai_ga_session_id";
export const GA_ACCOUNT_ID = "journey_ai_ga_account_id";

export const SUPPORTED_MIME_TYPES = new Set<string>([
  "text/x-c",
  "text/x-csharp",
  "text/x-c++",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/html",
  "text/x-java",
  "application/json",
  "text/markdown",
  "application/pdf",
  "text/x-php",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/x-python",
  "text/x-script.python",
  "text/x-ruby",
  "text/x-tex",
  "text/plain",
  "text/css",
  "text/javascript",
  "application/x-sh",
  "application/typescript",
]);

export const SUPPORTED_FILE_EXTENSIONS: ReadonlySet<string> = new Set([
  ".c",
  ".cs",
  ".cpp",
  ".doc",
  ".docx",
  ".html",
  ".java",
  ".json",
  ".md",
  ".pdf",
  ".php",
  ".pptx",
  ".py",
  ".rb",
  ".tex",
  ".txt",
  ".css",
  ".js",
  ".sh",
  ".ts",
]);

export const COMPONENT_RENDER_DEFAULT_PROPS: Record<
  EventDataType,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Record<string, any>
> = {
  token: {},
  message: {},
  done: {},
  agent_switch: {},
  function_call: {
    search_artifacts: {
      icon: FileSearch2,
    },
    web_search: {
      icon: Globe,
    },
  },
  function_call_output: {
    search_artifacts: {
      icon: Search,
    },
    web_search: {
      icon: Globe,
    },
    save_artifact: {
      icon: Save,
    },
  },
  handoff: {},
  error: {},
};

// Standard icons
export const ICONS = {
  organization: GalleryVerticalEnd,
  organization_files: Folders,
  workspace: GalleryVertical,
  account: StretchHorizontal,
  workspace_memories: Brain,
  workspace_files: Folder,
  new_chat: MessageCircle,
  organization_memories: BrainCircuit,
  add_user_to_organization: UserPlus,
  create_organization: BetweenHorizonalStart,
  profile: CircleUserRound,
  sign_out: LogOut,
};

// Utility function to get an icon component from the ICONS map
export const getIcon = (name: keyof typeof ICONS) => {
  return ICONS[name];
};
