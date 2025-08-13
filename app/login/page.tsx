'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';

const loginSchema = z.object({
  email: z.string().email('Invalid email address').min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required').min(3, 'Password must be at least 3 characters')
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [debugInfo, setDebugInfo] = useState('');
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange'
  });

  // Watch form values for debugging
  const watchedValues = watch();

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    setError('');
    setDebugInfo('');

    try {
      console.log('🔍 Form submission started');
      console.log('🔍 Form data:', data);
      
      // Trim whitespace from inputs
      const cleanData = {
        email: data.email.trim().toLowerCase(),
        password: data.password.trim()
      };
      
      console.log('🔍 Cleaned data:', cleanData);
      setDebugInfo(`Attempting login for: ${cleanData.email}`);
      
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cleanData),
        credentials: 'same-origin' // Include cookies
      });

      console.log('🔍 Response status:', response.status);
      console.log('🔍 Response headers:', Object.fromEntries(response.headers.entries()));
      
      const result = await response.json();
      console.log('🔍 Response data:', result);

      if (!response.ok) {
        throw new Error(result.error || `HTTP ${response.status}: Login failed`);
      }

      if (result.success) {
        console.log('✅ Login successful, redirecting to:', result.redirectTo);
        setDebugInfo(`Login successful! Redirecting to ${result.redirectTo}`);
        
        // Wait a bit longer to ensure cookie is set, then redirect
        setTimeout(() => {
          console.log('🔄 Executing redirect...');
          // Force a hard redirect to ensure cookies are included
          window.location.href = result.redirectTo || '/dashboard';
        }, 1000);
      } else {
        throw new Error('Login response missing success flag');
      }

    } catch (err) {
      console.error('🔍 Login error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Login failed - Unknown error';
      setError(errorMessage);
      setDebugInfo(`Error: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white rounded-lg card-shadow p-8">
          {/* Header */}
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Cloudify
            </h2>
            <p className="text-gray-600 mb-8">
              Sign in to your cloud optimization dashboard
            </p>
          </div>

          {/* Demo Credentials */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-medium text-blue-900 mb-2">Demo Credentials:</h3>
            <div className="text-sm text-blue-800 space-y-1">
              <div><strong>DevOps:</strong> ravi@example.com / password123</div>
              <div><strong>Finance:</strong> ananya@example.com / password123</div>
            </div>
            {process.env.NODE_ENV === 'development' && (
              <button
                type="button"
                onClick={() => {
                  // Auto-fill Ravi's credentials for testing
                  const form = document.querySelector('form') as HTMLFormElement;
                  const emailInput = form.querySelector('input[type="email"]') as HTMLInputElement;
                  const passwordInput = form.querySelector('input[type="password"]') as HTMLInputElement;
                  
                  if (emailInput && passwordInput) {
                    emailInput.value = 'ravi@example.com';
                    passwordInput.value = 'password123';
                    emailInput.dispatchEvent(new Event('input', { bubbles: true }));
                    passwordInput.dispatchEvent(new Event('input', { bubbles: true }));
                  }
                }}
                className="mt-2 px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded hover:bg-blue-200"
              >
                🚀 Quick Fill Ravi's Credentials
              </button>
            )}
          </div>

          {/* Debug Information (Development Only) */}
          {process.env.NODE_ENV === 'development' && debugInfo && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="text-sm text-yellow-800">
                <strong>Debug:</strong> {debugInfo}
              </div>
              <div className="text-xs text-yellow-600 mt-2">
                Current form values: {JSON.stringify(watchedValues)}
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="text-sm text-red-800">{error}</div>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email address
              </label>
              <input
                {...register('email')}
                type="email"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white placeholder-gray-500"
                placeholder="Enter your email"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                {...register('password')}
                type="password"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white placeholder-gray-500"
                placeholder="Enter your password"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Signing in...
                </div>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          {/* Signup Link */}
          <div className="text-center mt-6">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link href="/signup" className="text-blue-600 hover:text-blue-500 font-medium">
                Sign up here
              </Link>
            </p>
          </div>

          {/* Features Banner */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="text-center text-xs text-gray-500 space-y-1">
              <div>✨ Real-time cloud metrics monitoring</div>
              <div>🤖 AI-powered cost optimization suggestions</div>
              <div>🔒 Secure 2FA-protected actions</div>
              <div>📊 Multi-cloud support (AWS, GCP, Azure)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
