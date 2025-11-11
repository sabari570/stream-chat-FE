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
                                    background: "#333",
                                    color: "#fff",
                                    borderRadius: "10px",
                                },
                                success: {
                                    iconTheme: { primary: "#4ADE80", secondary: "#1F2937" },
                                },
                                error: {
                                    iconTheme: { primary: "#F87171", secondary: "#1F2937" },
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