// import { useRef, useState, useEffect } from "react";
// import { MessageCircle, Send, X } from "lucide-react";
// import { useWebSocketConnection } from "@/hooks/use-ws";
// import { GA_ACCOUNT_ID, GA_SESSION_ID } from "@/utils/vars";

// import { useListSessions } from "../api/list-sessions";
// import { useListAccounts } from "../api/list-accounts";
// import { useListMessages } from "../api/list-messages";

// const ChatHistory = ({
//   accountId,
//   sessionId,
// }: {
//   accountId: string;
//   sessionId: string;
// }) => {
//   // Fetch past messages from database

//   const { data: messages } = useListMessages({
//     queryParams: {
//       query: {
//         account_id: accountId,
//         session_id: sessionId,
//       },
//     },
//   });

//   const messagesEndRef = useRef<HTMLDivElement | null>(null);
//   const hasInitiallyScrolled = useRef(false);

//   useEffect(() => {
//     hasInitiallyScrolled.current = false;
//   }, [sessionId]);

//   useEffect(() => {
//     if (messages?.length && !hasInitiallyScrolled.current) {
//       messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//       hasInitiallyScrolled.current = true;
//     }
//   }, [messages]);

//   return (
//     <>
//       {messages?.map((message, i) => (
//         <ChatBubbles key={`${message.id}-${i}`} message={message} />
//       ))}
//       <div ref={messagesEndRef} />
//     </>
//   );
// };

// const ChatInput = ({ isOpen }: { isOpen: boolean }) => {
//   const inputRef = useRef<HTMLInputElement>(null);

//   const [inputValue, setInputValue] = useState("");

//   const { sendJsonMessage } = useWebSocketConnection();

//   useEffect(() => {
//     if (isOpen && inputRef.current) {
//       inputRef.current.focus();
//     }
//   }, [isOpen]);

//   const handleSendMessage = () => {
//     setInputValue("");
//   };

//   return (
//     <>
//       <input
//         ref={inputRef}
//         type="text"
//         value={inputValue}
//         onChange={(e) => setInputValue(e.target.value)}
//         onKeyDown={(e) => {
//           if (e.key === "Enter" && !e.shiftKey) {
//             e.preventDefault();
//             handleSendMessage();
//           }
//         }}
//         placeholder="Type your message..."
//         className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
//       />
//       <button
//         // onClick={handleSendMessage}
//         // disabled={!inputValue.trim()}
//         className="px-3 py-2 bg-green-700 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//         aria-label="Send message"
//       >
//         <Send size={16} />
//       </button>
//     </>
//   );
// };

// export const GeneralAssistantChatBox = ({
//   onClose,
//   isOpen,
// }: {
//   onClose: () => void;
//   isOpen: boolean;
// }) => {
//   const messagesEndRef = useRef<HTMLDivElement>(null);

//   const [sessionId, setSessionId] = useState<string | null>(() =>
//     localStorage.getItem(GA_SESSION_ID)
//   );

//   const [accountId, setAccountId] = useState<string | null>(() =>
//     localStorage.getItem(GA_ACCOUNT_ID)
//   );

//   const accountData = useListAccounts({
//     queryParams: {
//       query: {
//         is_general_assistant_account: true,
//       },
//     },
//   });

//   useEffect(() => {
//     if (accountData.isFetching) return;

//     if (accountData.data) {
//       setAccountId(accountData.data[0].id);
//       localStorage.setItem(GA_ACCOUNT_ID, accountData.data[0].id);
//     }
//   }, [accountData]);

//   const sessionData = useListSessions({
//     queryParams: {
//       query: {
//         account_id: accountId!,
//       },
//     },
//     queryConfig: {
//       enabled: !!accountId,
//     },
//   });

//   useEffect(() => {
//     if (!accountId) return;
//     if (sessionData.isFetching) return;
//     if (sessionData.data) {
//       setSessionId(sessionData.data[0].id);
//       localStorage.setItem(GA_SESSION_ID, sessionData.data[0].id);
//     }
//   }, [accountId, sessionData]);

//   if (!isOpen) return;

//   return (
//     <div className="w-80 h-96 bg-white rounded-lg shadow-2xl border border-gray-200 flex flex-col z-50 animate-in slide-in-from-bottom-4 duration-300">
//       {/* Header */}
//       <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-green-700 text-white rounded-t-lg">
//         <div className="flex items-center gap-2">
//           <MessageCircle size={20} />
//           <h3 className="font-semibold">General Assistant</h3>
//         </div>
//         <div className="flex items-center gap-1">
//           <button
//             onClick={onClose}
//             className="p-1 hover:bg-green-600 rounded transition-colors"
//             aria-label="Close chat"
//           >
//             <X size={16} />
//           </button>
//         </div>
//       </div>

//       <div className="flex-1 overflow-y-auto p-4 space-y-4">
//         {/** Insert chat messages here */}
//         {sessionId && accountId && (
//           <ChatHistory sessionId={sessionId} accountId={accountId} />
//         )}
//         <div ref={messagesEndRef} />
//       </div>

//       {/* Input */}
//       <div className="p-4 border-t border-gray-200">
//         <div className="flex gap-2">
//           <ChatInput isOpen={isOpen} />
//         </div>
//       </div>
//     </div>
//   );
// };
