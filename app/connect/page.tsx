'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const connectSchema = z.object({
  provider: z.enum(['aws', 'gcp', 'azure'], {
    required_error: 'Please select a cloud provider',
  }),
  accessKey: z.string().min(1, 'Access key is required'),
  secretKey: z.string().min(1, 'Secret key is required'),
  region: z.string().min(1, 'Region is required'),
});

type ConnectForm = z.infer<typeof connectSchema>;

const PROVIDERS = [
  {
    id: 'aws',
    name: 'Amazon Web Services',
    logo: '🟠',
    color: 'border-orange-500 bg-orange-50',
    description: 'Connect your AWS account',
    keyFormat: 'AKIA[0-9A-Z]{16}',
    regions: ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-south-1'],
  },
  {
    id: 'gcp',
    name: 'Google Cloud Platform',
    logo: '🔵',
    color: 'border-blue-500 bg-blue-50',
    description: 'Connect your GCP project',
    keyFormat: 'AIza[0-9A-Za-z-_]{35}',
    regions: ['us-central1', 'us-west1', 'europe-west1', 'asia-south1'],
  },
  {
    id: 'azure',
    name: 'Microsoft Azure',
    logo: '🔷',
    color: 'border-cyan-500 bg-cyan-50',
    description: 'Connect your Azure subscription',
    keyFormat: '[A-Za-z0-9]{32}',
    regions: ['East US', 'West US 2', 'West Europe', 'Central India'],
  },
];

export default function ConnectPage() {
  const [step, setStep] = useState(1);
  const [selectedProvider, setSelectedProvider] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ConnectForm>({
    resolver: zodResolver(connectSchema),
  });

  const watchedProvider = watch('provider');

  useEffect(() => {
    if (watchedProvider) {
      setSelectedProvider(watchedProvider);
    }
  }, [watchedProvider]);

  const generateSampleKeys = (provider: string) => {
    const samples = {
      aws: {
        accessKey: 'AKIAIOSFODNN7EXAMPLE',
        secretKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
      },
      gcp: {
        accessKey: 'AIzaSyDaGmWKa4JsXZ5iQK_example_key',
        secretKey: 'service-account-key.json',
      },
      azure: {
        accessKey: 'abcdef1234567890abcdef1234567890',
        secretKey: 'XYZ789xyz789XYZ789xyz789example',
      },
    };
    
    const sample = samples[provider as keyof typeof samples];
    if (sample) {
      setValue('accessKey', sample.accessKey);
      setValue('secretKey', sample.secretKey);
    }
  };

  const onSubmit = async (data: ConnectForm) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/connect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/2fa/setup');
        }, 2000);
      } else {
        setError(result.error || 'Failed to connect provider');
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
            <div className="text-6xl mb-4">✅</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Successfully Connected!
            </h1>
            <p className="text-gray-600 mb-4">
              Your cloud provider has been connected. Redirecting to set up 2FA...
            </p>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="bg-white rounded-xl shadow-lg">
          {/* Header */}
          <div className="px-8 py-6 border-b border-gray-200">
            <h1 className="text-3xl font-bold text-gray-900">Connect Cloud Provider</h1>
            <p className="text-gray-600 mt-2">
              Connect your cloud providers to start monitoring costs
            </p>
            
            {/* Step Indicator */}
            <div className="flex items-center mt-6 space-x-4">
              <div className={`flex items-center ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                  1
                </div>
                <span className="ml-2 font-medium">Choose Provider</span>
              </div>
              <div className="flex-1 h-0.5 bg-gray-200"></div>
              <div className={`flex items-center ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                  2
                </div>
                <span className="ml-2 font-medium">Enter Credentials</span>
              </div>
              <div className="flex-1 h-0.5 bg-gray-200"></div>
              <div className={`flex items-center ${step >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                  3
                </div>
                <span className="ml-2 font-medium">Confirm</span>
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
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  Select Cloud Provider
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {PROVIDERS.map((provider) => (
                    <button
                      key={provider.id}
                      onClick={() => {
                        setValue('provider', provider.id as any);
                        setSelectedProvider(provider.id);
                        setStep(2);
                      }}
                      className={`p-6 rounded-lg border-2 hover:shadow-lg transition-all ${
                        selectedProvider === provider.id
                          ? provider.color
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-4xl mb-4">{provider.logo}</div>
                      <h3 className="font-semibold text-gray-900">{provider.name}</h3>
                      <p className="text-sm text-gray-600 mt-2">{provider.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Enter {PROVIDERS.find(p => p.id === selectedProvider)?.name} Credentials
                  </h2>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    ← Back
                  </button>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                  <div className="flex items-start">
                    <div className="text-amber-600 mr-3">⚠️</div>
                    <div>
                      <h4 className="font-medium text-amber-800">Sandbox Mode</h4>
                      <p className="text-sm text-amber-700 mt-1">
                        This is a demo environment. You can use sample credentials or dummy values. 
                        Real cloud access is not required.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Access Key / Client ID
                    </label>
                    <input
                      {...register('accessKey')}
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white placeholder-gray-500"
                      placeholder={`Format: ${PROVIDERS.find(p => p.id === selectedProvider)?.keyFormat}`}
                    />
                    {errors.accessKey && (
                      <p className="mt-1 text-sm text-red-600">{errors.accessKey.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Secret Key / Client Secret
                    </label>
                    <input
                      {...register('secretKey')}
                      type="password"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white placeholder-gray-500"
                      placeholder="Enter secret key"
                    />
                    {errors.secretKey && (
                      <p className="mt-1 text-sm text-red-600">{errors.secretKey.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Region
                    </label>
                    <select
                      {...register('region')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    >
                      <option value="">Select region</option>
                      {PROVIDERS.find(p => p.id === selectedProvider)?.regions.map((region) => (
                        <option key={region} value={region}>
                          {region}
                        </option>
                      ))}
                    </select>
                    {errors.region && (
                      <p className="mt-1 text-sm text-red-600">{errors.region.message}</p>
                    )}
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => generateSampleKeys(selectedProvider)}
                      className="w-full px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      Use Sample Credentials
                    </button>
                  </div>
                </div>

                <div className="flex justify-between mt-8">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-6 py-2 text-gray-600 hover:text-gray-700 font-medium"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Connecting...' : 'Connect Provider'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
