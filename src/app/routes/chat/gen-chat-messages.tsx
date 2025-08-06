// /* eslint-disable react-hooks/exhaustive-deps */
// import { useEffect, useState } from "react";
// import { useQueryClient } from "@tanstack/react-query";

// import {
//   ChatInput,
//   type ChatInputType,
// } from "@/features/chat/components/chat-input";
// import { ResponseStream } from "@/features/chat/components/response-stream";
// import { useAuth } from "@/hooks/use-auth";

// import type { Message } from "@/types/models";

// import {
//   buildMessageSchema,
//   type BuildMessageSchema,
// } from "@/utils/build-message-schema";
// import { useComponent } from "@/hooks/use-component";
// import { WebSocketProvider } from "@/providers/web-sockets";
// import { ChatHistory } from "@/features/chat/components/chat-history";

// export const GenChat = () => {
//   const { accountId, sessionId } = useAuth();
//   const queryClient = useQueryClient();
//   const { onClearContainer } = useComponent();
//   const [newUserMessage, setNewUserMessage] = useState<string | null>(null);
//   const [newUserFiles, setNewUserFiles] = useState<File[] | null>(null);

//   const handleSendMessage = (input: ChatInputType, files?: File[]) => {
//     const message = input.content.trim();
//     if (!message) return;
//     if (files) {
//       setNewUserFiles(files);
//     }
//     setNewUserMessage(message);
//     setExpanded(true);
//   };

//   const [showTools, setShowTools] = useState<boolean>(false);

//   const handleSetShowTools = (value: boolean) => {
//     setShowTools(value);
//   };

//   const [newMessages, setNewMessages] = useState<{
//     toolCalls: (Message & { id: string })[];
//     messages: (Message & { id: string })[];
//   }>({
//     toolCalls: [],
//     messages: [],
//   });

//   const handleBuildMessage = (
//     type: "message" | "tool_call",
//     data: BuildMessageSchema
//   ) => {
//     setNewMessages((prev) => ({
//       messages:
//         type === "message"
//           ? [
//               ...prev.messages,
//               buildMessageSchema({
//                 ...data,
//               }),
//             ]
//           : prev.messages,
//       toolCalls:
//         type === "tool_call"
//           ? [
//               ...prev.toolCalls,
//               buildMessageSchema({
//                 ...data,
//               }),
//             ]
//           : prev.toolCalls,
//     }));
//   };

//   useEffect(() => {
//     if (!newUserMessage) return;

//     setShowTools(false);

//     queryClient.setQueryData<Message[]>(
//       ["messages", { account_id: accountId, session_id: sessionId }],
//       (old = []) => [
//         ...old,
//         ...newMessages.toolCalls,
//         ...newMessages.messages,
//         buildMessageSchema({
//           isUser: true,
//           message: newUserMessage,
//           newAttachments: newUserFiles,
//         }),
//       ]
//     );

//     setNewUserMessage(null);
//     setNewMessages(() => ({
//       toolCalls: [],
//       messages: [],
//     }));
//     onClearContainer();
//     setExpanded(false);
//   }, [newUserMessage]);

//   const [expanded, setExpanded] = useState(false);

//   // clear container when sessionId changes
//   useEffect(() => {
//     onClearContainer();
//   }, [sessionId]);

//   if (!accountId || !sessionId) return;

//   return (
//     <WebSocketProvider>
//       <div className="flex flex-col h-[85vh] max-h-[85vh] overflow-hidden">
//         <div className="flex-1 overflow-auto">
//           <div
//             className={`max-w-4xl mx-auto px-3 ${expanded ? "h-[90vh]" : ""}`}
//           >
//             {/* Render past messages */}
//             <ChatHistory accountId={accountId} sessionId={sessionId} />
//             {/* Render streaming response */}
//             <ResponseStream
//               handleBuildMessage={handleBuildMessage}
//               handleShowTools={handleSetShowTools}
//               showTools={showTools}
//               sessionId={sessionId}
//             />
//           </div>
//         </div>

//         <div className="flex-none sticky bottom-0 text-center">
//           <div className="max-w-4xl mx-auto mt-5 px-3">
//             <ChatInput
//               onSendMessage={handleSendMessage}
//               sessionId={sessionId}
//               accountId={accountId}
//             />
//             <p className="text-sm text-muted-foreground mt-1">
//               JourneyAI can make mistakes. Please check important information.
//             </p>
//           </div>
//         </div>
//       </div>
//     </WebSocketProvider>
//   );
// };
