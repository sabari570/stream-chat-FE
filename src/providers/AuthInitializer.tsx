import { useSetRecoilState } from "recoil";
import { authAtom } from "../recoil/atoms/authAtom";
import { userAtom } from "../recoil/atoms/userAtom";
import { useEffect } from "react";

export const AuthInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const setAuth = useSetRecoilState(authAtom);
  const setUser = useSetRecoilState(userAtom);

  useEffect(() => {
    const storedUserData = localStorage.getItem("user");
    if (storedUserData) {
      setAuth({
        isAuthenticated: true,
        isLoading: false,
        error: null,
        token: null,
      });
      if (storedUserData) {
        setUser(JSON.parse(storedUserData));
      }
    } else {
      setAuth({
        isAuthenticated: false,
        isLoading: false,
        error: null,
        token: null,
      });
      setUser(null);
      localStorage.removeItem("user");
    }
  }, [setAuth, setUser]);

  return <>{children}</>;
};