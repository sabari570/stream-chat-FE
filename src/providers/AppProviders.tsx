import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type React from "react";
import { RecoilRoot } from "recoil";
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { AuthInitializer } from "./AuthInitializer";
import { Toaster } from "react-hot-toast";
import { SocketProvider } from "./SocketProvider";
import { usePresenceEvents } from "../hooks/useSocketEvents/usePresenceEvents";
import { ThemeProvider } from "./ThemeProvider";

const queryClient = new QueryClient();

const SocketInitializer = () => {
  usePresenceEvents();
  return null;
};

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <ThemeProvider>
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
                                        background: "var(--card)",
                                        color: "var(--card-foreground)",
                                        borderRadius: "12px",
                                        border: "1px solid var(--border)",
                                    },
                                    success: {
                                        iconTheme: { primary: "#10b981", secondary: "var(--card)" },
                                    },
                                    error: {
                                        iconTheme: { primary: "#ef4444", secondary: "var(--card)" },
                                    },
                                }}
                            />
                        </AuthInitializer>
                    </SocketProvider>
                    <ReactQueryDevtools initialIsOpen={false} />
                </QueryClientProvider>
            </RecoilRoot>
        </ThemeProvider>
    )
}
