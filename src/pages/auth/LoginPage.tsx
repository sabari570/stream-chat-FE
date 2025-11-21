import React from 'react';
import { useForm } from 'react-hook-form';

import { Link, useNavigate } from 'react-router-dom';
import { useRecoilState, useSetRecoilState } from 'recoil';
import TextField from '../../components/common/TextField';
import Card from '../../components/common/Card';
import ErrorMessage from '../../components/common/ErrorMessage';
import Button from '../../components/common/Button';
import { userAtom } from '../../recoil/atoms/userAtom';
import { authAtom } from '../../recoil/atoms/authAtom';
import { useLoginMutation } from '../../hooks/useAuthMutation';
import { useSocketContext } from '../../providers/SocketProvider';

type FormValues = {
  username: string;
  password: string;
  remember?: boolean;
};

const LoginPage: React.FC = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    mode: 'onSubmit',
    reValidateMode: 'onSubmit'
  });
  const setUser = useSetRecoilState(userAtom);
  const [_, setAuth] = useRecoilState(authAtom);
  const navigate = useNavigate();
  const [loading, setIsLoading] = React.useState<boolean>(false);
  const [serverMessage, setServerMessage] = React.useState<string | null>(null);
  const { connectPresenceSocket, connectConversationSocket } = useSocketContext();

  const loginMutation = useLoginMutation({
    onMutate: () => {
      setIsLoading(true);
      setServerMessage(null);
    },
    onSuccess: (data) => {
      setUser(data.user);
      setAuth({ isAuthenticated: true, isLoading: false, error: null, token: null });
      setIsLoading(false);
      connectPresenceSocket("presence/");
      connectConversationSocket("conversations/");
      console.log("✅ Presence socket connected after login");
      console.log("✅ Conversation socket connected after login");
      navigate("/dashboard");
    },
    onError: (error) => {
      console.error("Login error:", error);
      setIsLoading(false);
      setServerMessage("Invalid username or password");
      setAuth({ isAuthenticated: false, isLoading: false, error: null, token: null });
    },
  });

  const onSubmit = async (data: FormValues) => {
    loginMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-100 to-slate-200 p-4">
      <div className="w-full max-w-md">
        <Card className="p-8 shadow-lg rounded-2xl bg-white">
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-bold text-gray-800">Welcome Back 👋</h1>
            <p className="text-sm text-gray-500 mt-2">
              Sign in to continue to your dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Username */}
            <div>
              <TextField
                label="Username"
                placeholder="yourusername"
                {...register('username', { required: 'Username is required' })}
                name="username"
                error={errors.username?.message as string | undefined}
              />
            </div>

            {/* Password */}
            <div>
              <TextField
                label="Password"
                type="password"
                placeholder="••••••••"
                {...register('password', { required: 'Password is required' })}
                name="password"
                error={errors.password?.message as string | undefined}
              />
            </div>

            {/* Remember Me + Forgot Password */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-gray-600">
                <input
                  {...register('remember')}
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                Remember me
              </label>
            </div>

            {/* Error Message */}
            {serverMessage && <ErrorMessage message={serverMessage} />}

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              loading={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>

            {/* Divider */}
            <div className="flex items-center justify-center mt-4">
              <div className="w-full h-px bg-gray-200"></div>
              <span className="px-2 text-sm text-gray-400">or</span>
              <div className="w-full h-px bg-gray-200"></div>
            </div>

            {/* Signup link */}
            <p className="text-center text-sm text-gray-600 mt-4">
              Don’t have an account?{' '}
              <Link
                to="/auth/signup"
                className="text-primary font-medium hover:underline"
              >
                Create one
              </Link>
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
