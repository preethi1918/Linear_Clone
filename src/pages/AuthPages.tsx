import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { useTrinex } from '../context/TrinexContext';
import { TrinexLogo } from '../components/ui/Primitives';

const AUTH_BG_IMAGE = '/src/assets/images/auth_panel_architecture_1798597713827.jpg';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const signupSchema = z
  .object({
    name: z.string().min(2, 'Enter your full name'),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Confirm your password'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const resetSchema = z
  .object({
    email: z.string().email('Enter a valid email address'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Confirm your new password'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F8FAFC] dark:bg-[#0B1120] lg:grid-cols-12">
      {/* Left: Form Column */}
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="flex items-center justify-between">
          <Link to="/login" className="focus:outline-none">
            <TrinexLogo />
          </Link>
        </div>

        <div className="mx-auto my-10 w-full max-w-[400px]">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Linear Clone · Built by Team TriNex. Local browser storage mode is active; connect Firebase later to enable cloud authentication and multi-device sync.
        </p>
      </div>

      {/* Right: Architectural Brand Panel */}
      <div className="relative hidden overflow-hidden bg-[#0B1120] lg:col-span-6 lg:block">
        <img
          src={AUTH_BG_IMAGE}
          alt="Deep navy architectural glass planes"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120]/95 via-[#0B1120]/45 to-[#0B1120]/30" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="font-display text-2xl font-semibold leading-snug tracking-tight text-balance max-w-md">
            Structured execution for product and engineering teams.
          </p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            Plan development cycles, organize multi-project issues, track board flow, and keep every decision connected in one focused workspace.
          </p>
        </div>
      </div>
    </div>
  );
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500';

export function LoginPage() {
  const navigate = useNavigate();
  const { loginWithEmail, loginWithDemoAccount } = useTrinex();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    setServerError(null);
    const res = await loginWithEmail(values.email, values.password);
    if (res.ok) {
      navigate('/', { replace: true });
    } else {
      setServerError(res.error ?? 'Sign in failed.');
    }
  };

  return (
    <AuthLayout title="Sign in to Linear Clone" subtitle="Enter your credentials or launch the pre-seeded workspace.">
      <button
        type="button"
        onClick={() => {
          loginWithDemoAccount('usr_maya_chen');
          navigate('/', { replace: true });
        }}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
      >
        <span>Continue as Maya Chen (Sample Workspace)</span>
        <ArrowRight className="h-4 w-4" />
      </button>

      <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        <span>or sign in with email</span>
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
            {serverError}
          </div>
        )}

        <div>
          <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="name@company.com"
            className={inputClass}
            {...register('email')}
          />
          {errors.email && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.email.message}</p>}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="login-password" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter password"
              className={`${inputClass} pr-10`}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>Sign in</span>
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        New to Linear Clone?{' '}
        <Link to="/signup" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}

export function SignupPage() {
  const navigate = useNavigate();
  const { signupWithEmail } = useTrinex();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (values: z.infer<typeof signupSchema>) => {
    setServerError(null);
    const res = await signupWithEmail(values.name, values.email, values.password);
    if (res.ok) {
      navigate('/', { replace: true });
    } else {
      setServerError(res.error ?? 'Could not create account.');
    }
  };

  return (
    <AuthLayout title="Create your workspace" subtitle="Start organizing projects and issues in seconds.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
            {serverError}
          </div>
        )}

        <div>
          <label htmlFor="signup-name" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Full name
          </label>
          <input id="signup-name" type="text" placeholder="Alex Rivera" className={inputClass} {...register('name')} />
          {errors.name && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="signup-email" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Email address
          </label>
          <input
            id="signup-email"
            type="email"
            placeholder="alex@company.com"
            className={inputClass}
            {...register('email')}
          />
          {errors.email && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="signup-password" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Password
          </label>
          <div className="relative">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="At least 6 characters"
              className={`${inputClass} pr-10`}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.password.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="signup-confirm" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Confirm password
          </label>
          <input
            id="signup-confirm"
            type={showPassword ? 'text' : 'password'}
            placeholder="Repeat password"
            className={inputClass}
            {...register('confirmPassword')}
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.confirmPassword.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>Create account</span>
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  const { resetPasswordLocal } = useTrinex();
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = async (values: z.infer<typeof resetSchema>) => {
    setServerError(null);
    const res = await resetPasswordLocal(values.email, values.newPassword);
    if (res.ok) {
      setDone(true);
    } else {
      setServerError(res.error ?? 'Could not reset password.');
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Update the password for an account stored in this browser."
    >
      {done ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600 dark:text-emerald-400" />
          <h2 className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Password updated
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Your new credentials are active for local sign-in.
          </p>
          <Link
            to="/login"
            className="mt-4 inline-flex items-center justify-center rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            Return to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {serverError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
              {serverError}
            </div>
          )}

          <div>
            <label htmlFor="reset-email" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Account email
            </label>
            <input
              id="reset-email"
              type="email"
              placeholder="name@company.com"
              className={inputClass}
              {...register('email')}
            />
            {errors.email && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="reset-new" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              New password
            </label>
            <input
              id="reset-new"
              type="password"
              placeholder="At least 6 characters"
              className={inputClass}
              {...register('newPassword')}
            />
            {errors.newPassword && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.newPassword.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="reset-confirm" className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Confirm new password
            </label>
            <input
              id="reset-confirm"
              type="password"
              placeholder="Repeat new password"
              className={inputClass}
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Reset password</span>
          </button>

          <p className="pt-2 text-center text-sm text-slate-500 dark:text-slate-400">
            <Link to="/login" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
              Back to sign in
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
