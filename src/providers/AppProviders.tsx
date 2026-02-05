import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type React from "react";
import { RecoilRoot } from "recoil";
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { AuthInitializer } from "./AuthInitializer";
import { Toaster } from "react-hot-toast";
import { SocketProvider } from "./SocketProvider";
import { usePresenceEvents } from "../hooks/useSocketEvents/usePresenceEvents";

const queryClient = new QueryClient();

const SocketInitializer = () => {
  usePresenceEvents();
  return null;
};

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <RecoilRoot>
            <QueryClientProvider client={queryClient}>
                <SocketProvider>
                     <SocketInitializer />
                    <AuthInitializer>
                        {children}
                        <Toaster
                            position="top-right"
                            toastOptions={{
                                duration: 3500,
                                style: {
                                    background: "#0f172a",
                                    color: "#e2e8f0",
                                    borderRadius: "12px",
                                    border: "1px solid #1f2937",
                                },
                                success: {
                                    iconTheme: { primary: "#34d399", secondary: "#0f172a" },
                                },
                                error: {
                                    iconTheme: { primary: "#f43f5e", secondary: "#0f172a" },
                                },
                            }}
                        />
                    </AuthInitializer>
                </SocketProvider>
                <ReactQueryDevtools initialIsOpen={false} />
            </QueryClientProvider>
        </RecoilRoot>
    )
}