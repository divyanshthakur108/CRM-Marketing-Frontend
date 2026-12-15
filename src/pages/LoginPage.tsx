import { GoogleSignInButton } from '../components/auth/GoogleSignInButton';
import { isGoogleSignInEnabled } from '../lib/google';
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '../lib/zodResolver';
import * as z from 'zod';
import { Building2 } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useAuthStore } from '../store/useAuthStore';
import { useToast } from '../components/ui/Toast';
import axios from 'axios';

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, googleLogin } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const from = location.state?.from?.pathname;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const handleRedirectAfterAuth = (authUser: {
    isPlatformAdmin?: boolean;
    role?: string;
    onboardingStatus?: string;
  }) => {
    if (authUser.isPlatformAdmin || authUser.role === 'platform_admin') {
      navigate('/admin/organizations', { replace: true });
    } else if (authUser.onboardingStatus && authUser.onboardingStatus !== 'completed') {
      navigate('/onboarding', { replace: true });
    } else {
      navigate(from || '/dashboard', { replace: true });
    }
  };

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    try {
      const authUser = await login(data.email, data.password);
      toast({
        title: 'Authentication Successful',
        message: `Signed in as ${data.email}`,
        type: 'success',
      });
      handleRedirectAfterAuth(authUser);
    } catch (err: unknown) {
      let message = 'Invalid credentials. Please check your email and password.';
      if (axios.isAxiosError(err) && err.response?.data?.error?.message) {
        message = err.response.data.error.message;
      }
      toast({
        title: 'Login Failed',
        message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full text-center">
      {/* 1. App Icon */}
      <div className="mx-auto w-10 h-10 bg-[#0A0A0A] text-white rounded-[8px] flex items-center justify-center mb-4">
        <Building2 className="w-5 h-5" />
      </div>

      {/* 2. Heading */}
      <h1 className="text-[24px] font-semibold tracking-tight text-[#0A0A0A]">
        Sign in to your account
      </h1>

      {/* 3. Subtitle */}
      <p className="text-[14px] text-[#525252] mt-1 mb-6">
        Welcome back to your RealCRM workspace
      </p>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
        {/* Email Address */}
        <div>
          <Input
            label="Email address"
            type="email"
            placeholder="name@company.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
        </div>

        {/* Password with Forgot? link */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="password"
              className="block text-[12px] font-medium text-[#525252]"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-[12px] text-[#525252] hover:text-[#0A0A0A] transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />
        </div>

        {/* Sign In Button */}
        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full"
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            Sign in
          </Button>
        </div>
      </form>

      {isGoogleSignInEnabled && (
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E5E5E5]" />
          </div>
          <div className="relative flex justify-center text-[12px]">
            <span className="bg-white px-3 text-[#737373]">or continue with</span>
          </div>
        </div>
      )}

      {/* "Continue with Google": real ID-token flow, verified by the backend */}
      <GoogleSignInButton
        onError={(message) => toast({ title: 'Sign In Failed', message, type: 'error' })}
        onCredential={async (idToken) => {
          try {
            const authUser = await googleLogin(idToken);
            toast({
              title: 'Google Sign In',
              message: `Signed in as ${authUser.email}`,
              type: 'success',
            });
            handleRedirectAfterAuth(authUser);
          } catch {
            toast({
              title: 'Sign In Failed',
              message: 'Google authentication failed',
              type: 'error',
            });
          }
        }}
      />
    </div>
  );
}
