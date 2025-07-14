// import React from "react";
// import { v4 as uuid } from "uuid";
// import type { AgentResponseTokenStreamEvent, EventDataType } from "@/types/api";
// import type { IComponent } from "./dynamic-rendering/service";
// import type { Message, MessageOutputMessageType } from "@/types/models";
// import { FunctionToolCallAccordion } from "@/features/chat/components/function-tool-call-accordion";
// import { ChatBubble } from "@/features/chat/components/chat-bubble";
// import { ToolCallIndicatorBadge } from "@/features/chat/components/tool-call-indicator-badge";

// type HandlerResult = {
//   message: React.ReactNode | null;
//   event: IComponent | null;
// };

// type ReturnType = () => HandlerResult;

// // main entry point
// export const components = (
//   which: "message" | "event",
//   eventType: EventDataType,
//   args: Record<string, unknown>
// ): IComponent | React.ReactNode | null => {
//   // map each eventType to a function returning both variants
//   const map: Record<EventDataType, ReturnType> = {
//     web_search_call: () => {
//       const text = "Search the web";
//       const badge = <ToolCallIndicatorBadge text={text} />;
//       return {
//         event: {
//           type: "ToolCallIndicatorBadge",
//           data: {
//             id: uuid(),
//             text: "Searched the Web",
//           },
//         },
//         message: badge,
//       };
//     },
//     file_search_call: () => {
//       const text = "Search through files";
//       const badge = <ToolCallIndicatorBadge text={text} />;
//       return {
//         event: {
//           type: "ToolCallIndicatorBadge",
//           data: {
//             id: uuid(),
//             text: "Searched through files",
//           },
//         },
//         message: badge,
//       };
//     },
//     function_call: () => {
//       const data = args;
//       const extractedArgs = JSON.parse(data.arguments as string) as {
//         artifact_type: string;
//         title: string;
//         body: string;
//       };

//       return {
//         message: (
//           <FunctionToolCallAccordion
//             title={`${extractedArgs.artifact_type} | ${extractedArgs.title}`}
//           >
//             <p>{extractedArgs.body}</p>
//           </FunctionToolCallAccordion>
//         ),
//         event: {
//           type: "FunctionToolCallAccordion",
//           data: {
//             id: uuid(),
//             title: `${extractedArgs.artifact_type} | ${extractedArgs.title}`,
//             items: [
//               {
//                 type: "Paragraph",
//                 data: {
//                   id: uuid(),
//                   text: extractedArgs.body,
//                 },
//               },
//             ],
//           },
//         },
//       };
//     },
//     agent_switch: () => {
//       return {
//         message: null,
//         event: {
//           type: "ChatLoading",
//           data: {
//             id: uuid(),
//           },
//         },
//       };
//     },
//     token: () => {
//       const data = args as AgentResponseTokenStreamEvent & {
//         prevComponent: IComponent;
//       };
//       return {
//         message: null,
//         event: {
//           type: "ChatBubble",
//           data: {
//             id: uuid(),
//             content: data.delta,
//             isUser: false,
//             isStreaming: true,
//           },
//         },
//       };
//     },
//     message: () => {
//       // const msgdata = args as Message;
//       // const msgoutput = msgdata.output as MessageOutputMessageType;

//       // const content = msgoutput.content.find((c) => c.type === "output_text");

//       // const evtdata = args as AgentResponseMessageOutputEvent;

//       if (which === "message") {
//         const msgdata = args as Message;
//         const msgoutput = msgdata.output as MessageOutputMessageType;

//         const content = msgoutput.content.find((c) => c.type === "output_text");
//         return {
//           message: (
//             <ChatBubble
//               isUser={false}
//               content={content?.text || ""}
//               attachments={msgdata.attachments}
//             />
//           ),
//           event: null,
//         };
//       } else {
//         // const evtdata = args as AgentResponseMessageOutputEvent;
//         return {
//           message: null,
//           event: null,
//         };
//       }
//     },
//     done: () => {
//       return {
//         message: null,
//         event: null,
//       };
//     },
//     handoff: () => {
//       return {
//         message: null,
//         event: null,
//       };
//     },
//     function_call_output: () => {
//       return {
//         message: null,
//         event: null,
//       };
//     },
//     error: () => {
//       return {
//         message: null,
//         event: null,
//       };
//     },
//   };

//   const handler = map[eventType];
//   // no matching eventType
//   if (!handler) return null;
//   return handler()[which];
// };
