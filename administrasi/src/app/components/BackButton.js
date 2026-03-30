'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

export default function BackButton({ href, label = 'Kembali', className = '' }) {
  const router = useRouter();
  
  const handleBack = () => {
    if (href) {
      router.push(href);
    } else {
      router.back();
    }
  };
  
  return (
    <button
      onClick={handleBack}
      className={`flex items-center text-gray-600 hover:text-gray-900 transition-colors ${className}`}
    >
      <ArrowLeftIcon className="h-4 w-4 mr-1" />
      <span>{label}</span>
    </button>
  );
} 