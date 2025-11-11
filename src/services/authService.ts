import api from "../interceptors/axiosInterceptor"
import type { AuthResponse, LoginPayload, SignupPayload } from "../utils/types"

export const authService = {
  signup: async (payload: SignupPayload): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/register/", payload);
    return response.data;
  },

  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/login/", payload);
    return response.data;
  }
}