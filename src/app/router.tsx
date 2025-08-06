import { createBrowserRouter, RouterProvider } from "react-router";
import { useMemo } from "react";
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
import { ProfilePage } from "./routes/profile/profile";

const createAppRouter = (queryClient: QueryClient) =>
  createBrowserRouter([
    {
      path: "/",
      element: <AuthPage />,
      errorElement: <ErrorPage />,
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
          <ChatLayout />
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
