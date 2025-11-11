import type React from "react";
import { useRecoilValue } from "recoil";
import { authAtom } from "../recoil/atoms/authAtom";
import { Navigate } from "react-router-dom";

export const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const auth = useRecoilValue(authAtom);

    if (auth.isLoading) return null;

    return auth.isAuthenticated ? <Navigate to={"/dashboard"} replace /> : <>{children}</>
}