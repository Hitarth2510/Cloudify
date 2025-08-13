'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const setupSchema = z.object({
  token: z.string().length(6, 'Token must be exactly 6 digits').regex(/^\d+$/, 'Token must be numeric'),
});

type SetupForm = z.infer<typeof setupSchema>;

export default function TwoFASetupPage() {
  const [step, setStep] = useState(1);
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<SetupForm>({
    resolver: zodResolver(setupSchema),
  });

  useEffect(() => {
    generateSecret();
  }, []);

  const generateSecret = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/2fa/setup', {
        method: 'POST',
        credentials: 'include',
      });

      const result = await response.json();

      if (response.ok) {
        setQrCode(result.qrCode);
        setSecret(result.secret);
      } else {
        setError(result.error || 'Failed to generate 2FA secret');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: SetupForm) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/2fa/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          token: data.token,
          setup: true,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/dashboard');
        }, 2000);
      } else {
        setError(result.error || 'Invalid verification code');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-6xl mb-4">🔐</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              2FA Setup Complete!
            </h1>
            <p className="text-gray-600 mb-4">
              Two-factor authentication is now enabled. Redirecting to dashboard...
            </p>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-xl shadow-lg">
          {/* Header */}
          <div className="px-8 py-6 border-b border-gray-200">
            <h1 className="text-3xl font-bold text-gray-900">Setup Two-Factor Authentication</h1>
            <p className="text-gray-600 mt-2">
              Secure your account with TOTP-based 2FA
            </p>
            
            {/* Step Indicator */}
            <div className="flex items-center mt-6 space-x-4">
              <div className={`flex items-center ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                  1
                </div>
                <span className="ml-2 font-medium">Install App</span>
              </div>
              <div className="flex-1 h-0.5 bg-gray-200"></div>
              <div className={`flex items-center ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                  2
                </div>
                <span className="ml-2 font-medium">Scan QR Code</span>
              </div>
              <div className="flex-1 h-0.5 bg-gray-200"></div>
              <div className={`flex items-center ${step >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                  3
                </div>
                <span className="ml-2 font-medium">Verify</span>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-8">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            {step === 1 && (
              <div className="text-center">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  Install Authenticator App
                </h2>
                <p className="text-gray-600 mb-8">
                  First, download a TOTP authenticator app on your mobile device:
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="text-2xl mb-2">📱</div>
                    <h3 className="font-medium text-gray-900">Google Authenticator</h3>
                    <p className="text-sm text-gray-600">iOS & Android</p>
                  </div>
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="text-2xl mb-2">🔐</div>
                    <h3 className="font-medium text-gray-900">Authy</h3>
                    <p className="text-sm text-gray-600">iOS & Android</p>
                  </div>
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="text-2xl mb-2">🛡️</div>
                    <h3 className="font-medium text-gray-900">Microsoft Authenticator</h3>
                    <p className="text-sm text-gray-600">iOS & Android</p>
                  </div>
                </div>

                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  I have an authenticator app
                </button>
              </div>
            )}

            {step === 2 && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Scan QR Code
                  </h2>
                  <button
                    onClick={() => setStep(1)}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    ← Back
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="text-center">
                    <p className="text-gray-600 mb-4">
                      Scan this QR code with your authenticator app:
                    </p>
                    
                    {loading ? (
                      <div className="w-64 h-64 bg-gray-100 rounded-lg flex items-center justify-center mx-auto">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                      </div>
                    ) : qrCode ? (
                      <div className="w-64 h-64 bg-white p-4 rounded-lg border mx-auto">
                        <img 
                          src={qrCode} 
                          alt="2FA QR Code" 
                          className="w-full h-full"
                        />
                      </div>
                    ) : (
                      <div className="w-64 h-64 bg-gray-100 rounded-lg flex items-center justify-center mx-auto">
                        <span className="text-gray-500">QR Code failed to load</span>
                      </div>
                    )}

                    {secret && (
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-2">
                          Can't scan? Enter this code manually:
                        </p>
                        <code className="text-sm font-mono text-gray-800 break-all">
                          {secret}
                        </code>
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="font-medium text-gray-900 mb-4">Instructions:</h3>
                    <ol className="text-sm text-gray-600 space-y-2">
                      <li className="flex items-start">
                        <span className="font-medium text-blue-600 mr-2">1.</span>
                        Open your authenticator app
                      </li>
                      <li className="flex items-start">
                        <span className="font-medium text-blue-600 mr-2">2.</span>
                        Tap "Add account" or "+"
                      </li>
                      <li className="flex items-start">
                        <span className="font-medium text-blue-600 mr-2">3.</span>
                        Choose "Scan QR code"
                      </li>
                      <li className="flex items-start">
                        <span className="font-medium text-blue-600 mr-2">4.</span>
                        Point your camera at the QR code
                      </li>
                      <li className="flex items-start">
                        <span className="font-medium text-blue-600 mr-2">5.</span>
                        The app will show "Cloudify"
                      </li>
                    </ol>

                    <button
                      onClick={() => setStep(3)}
                      className="w-full mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      I've added the account
                    </button>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Verify Setup
                  </h2>
                  <button
                    onClick={() => setStep(2)}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    ← Back
                  </button>
                </div>

                <div className="max-w-md mx-auto">
                  <p className="text-gray-600 mb-6 text-center">
                    Enter the 6-digit code from your authenticator app to complete setup:
                  </p>

                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div>
                      <label htmlFor="token" className="block text-sm font-medium text-gray-700 mb-2">
                        Verification Code
                      </label>
                      <input
                        {...register('token')}
                        type="text"
                        id="token"
                        maxLength={6}
                        className="w-full px-4 py-3 text-center text-2xl font-mono border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white placeholder-gray-400"
                        placeholder="000000"
                        autoComplete="off"
                      />
                      {errors.token && (
                        <p className="mt-1 text-sm text-red-600">{errors.token.message}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={loading || watch('token')?.length !== 6}
                      className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Verifying...' : 'Complete Setup'}
                    </button>
                  </form>

                  <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2">Why 2FA?</h4>
                    <p className="text-sm text-blue-800">
                      Two-factor authentication protects destructive actions like stopping instances 
                      or terminating resources, ensuring only authorized users can make cost-impacting changes.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
