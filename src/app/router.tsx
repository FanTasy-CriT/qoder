import React, { useMemo, useEffect } from 'react';
import { createBrowserRouter, RouterProvider, useLocation, useNavigate, Outlet } from "react-router";
import { QueryClient } from "@tanstack/react-query";
import { ChatBody } from "./routes/chat/chat-body";

import { Chat } from "./routes/chat/chat-messages";
import { NewChatV2 } from "./routes/chat/new-chat";
import { ErrorPage } from "./routes/error";
import { AuthPage } from "./routes/auth/auth";
import {
  SubscriptionSuccess,
  SubscriptionCancel,
} from "../features/subscription/SubscriptionResultPages";
import { PricingPage } from "../features/subscription/PricingPage";

import { loader as chatMessagesLoader } from "@/features/chat/loaders/chat-messages-loader";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { ChatLayout } from "@/components/layout/chat-layout";
import { WebSocketProvider } from "@/providers/web-sockets";
import { ProfilePage } from "./routes/profile/profile";
import { useStreaming } from '@/providers/streaming';

const RootLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { isStreaming } = useStreaming();
  const location = useLocation();
  const navigate = useNavigate();
  const lastLocationRef = React.useRef(location);

  // Navigation-blocking logic removed as requested

  // beforeunload event logic removed as requested

  return <>{children}</>;
};

const createAppRouter = (queryClient: QueryClient) =>
  createBrowserRouter([
    {
      path: "/",
      element: <RootLayout><Outlet /></RootLayout>,
      errorElement: <ErrorPage />,
      children: [
        {
          index: true,
          element: <AuthPage />,
        },
    // {
    //   path: "/setup",
    //   element: (
    //     <ProtectedRoute>
    //       <ChatLayout />
    //     </ProtectedRoute>
    //   ),
    // },
        {
          path: "/pricing",
          element: (
            <ProtectedRoute>
              <PricingPage />
            </ProtectedRoute>
          ),
        },
        {
          path: "/subscription/success",
          element: <SubscriptionSuccess />,
        },
        {
          path: "/subscription/cancel",
          element: <SubscriptionCancel />,
        },
        {
          path: "/profile",
          element: (
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          ),
        },
        {
          path: "/o/:organizationId",
          element: (
            <ProtectedRoute>
              <WebSocketProvider>
                <ChatLayout />
              </WebSocketProvider>
            </ProtectedRoute>
          ),
          children: [
            {
              path: "/o/:organizationId/a/:accountId",
              element: (
                <ChatBody>
                  <NewChatV2 />
                </ChatBody>
              ),
            },
            {
              path: "/o/:organizationId/a/:accountId/s/:sessionId",
              element: (
                <ChatBody>
                  <Chat />
                </ChatBody>
              ),
              loader: chatMessagesLoader(queryClient),
            },
          ],
        },
      ],
    },
    // {
    //   path: "/a/:accountId",
    //   element: (
    //     <ProtectedRoute>
    //       <ChatLayout />
    //     </ProtectedRoute>
    //   ),
    //   children: [
    //     {
    //       path: "/a/:accountId",
    //       element: (
    //         <ChatBody>
    //           <NewChatV2 />
    //         </ChatBody>
    //       ),
    //     },
    //     {
    //       path: "/a/:accountId/s/:sessionId",
    //       element: (
    //         <ChatBody>
    //           <Chat />
    //         </ChatBody>
    //       ),
    //       loader: chatMessagesLoader(queryClient),
    //     },
    //   ],
    // },
    // {
    //   path: "/subscription/success",
    //   element: <SubscriptionSuccess />,
    // },
    // {
    //   path: "/subscription/cancel",
    //   element: <SubscriptionCancel />,
    // },
    // {
    //   path: "/profile",
    //   element: (
    //     <ProtectedRoute>
    //       <ProfilePage />
    //     </ProtectedRoute>
    //   ),
    // },
  ]);

export const AppRouter = ({ queryClient }: { queryClient: QueryClient }) => {
  const router = useMemo(() => createAppRouter(queryClient), [queryClient]);
  return <RouterProvider router={router} />;
};
