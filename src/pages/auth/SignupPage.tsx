import React from 'react';
import { useForm } from 'react-hook-form';
import { useRecoilState, useSetRecoilState } from 'recoil';
import { useNavigate, Link } from 'react-router-dom';
import { userAtom } from '../../recoil/atoms/userAtom';
import { authAtom } from '../../recoil/atoms/authAtom';
import Card from '../../components/common/Card';
import TextField from '../../components/common/TextField';
import ErrorMessage from '../../components/common/ErrorMessage';
import Button from '../../components/common/Button';
import SuccessMessage from '../../components/common/SuccessMessage';
import { isEmail, isUsernameValid, passwordStrength } from '../../utils/validation';
import { useSignupMutation } from '../../hooks/useAuthMutation';

type FormValues = {
  username: string;
  email: string;
  password: string;
  password_confirm: string;
};

const SignupPage: React.FC = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    mode: 'onSubmit',
    reValidateMode: 'onSubmit'
  });
  const password = watch('password', '');
  const navigate = useNavigate();
  const setUser = useSetRecoilState(userAtom);
  const [auth, setAuth] = useRecoilState(authAtom);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [loading, setIsLoading] = React.useState<boolean>(false);
  const [serverMessage, setServerMessage] = React.useState<string | null>(null);

  const signupMutation = useSignupMutation({
    onMutate: () => {
      setIsLoading(true);
      setServerMessage(null);
    },
    onSuccess: (res) => {
      setUser(res.user);
      setSuccess('Account created successfully!');
      navigate('/auth/login');
    },
    onError: (error: any) => {
      console.log("Error message: ", error);
      setIsLoading(false);
      setServerMessage(error.message || "Registration failed");
    },
  });

  const onSubmit = async (data: FormValues) => {
    signupMutation.mutate(data);
  };

  const strength = passwordStrength(password);

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 p-4">
      <div className="w-full max-w-md">
        <Card>
          <h1 className="text-2xl font-semibold mb-2 text-slate-100">Create your account</h1>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <TextField
              label="Username"
              placeholder="yourusername"
              {...register('username', {
                required: 'Username is required',
                validate: (v) => isUsernameValid(v) || 'Username must be alphanumeric and 3+ chars'
              })}
              name="username"
              error={errors.username?.message as string | undefined}
            />
            <TextField
              label="Email"
              type="email"
              placeholder="name@example.com"
              {...register('email', {
                required: 'Email is required',
                validate: (v) => isEmail(v) || 'Invalid email address'
              })}
              name="email"
              error={errors.email?.message as string | undefined}
            />
            <TextField
              label="Password"
              type="password"
              placeholder="••••••••"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'Minimum 8 characters' }
              })}
              name="password"
              error={errors.password?.message as string | undefined}
              helperText={`Strength: ${strength.message}`}
            />
            <TextField
              label="Confirm Password"
              type="password"
              placeholder="Confirm password"
              {...register('password_confirm', {
                required: 'Please confirm your password',
                validate: (v) => v === password || 'Passwords do not match'
              })}
              name="password_confirm"
              error={errors.password_confirm?.message as string | undefined}
            />

            {serverMessage && <ErrorMessage message={serverMessage} />}
            {success && <SuccessMessage message={success} />}

            <div className="flex items-center justify-between">
              <Button type="submit" variant="primary" loading={loading}>Create account</Button>
              <Link to="/auth/login" className="text-sm text-cyan-400">Have an account?</Link>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default SignupPage;
