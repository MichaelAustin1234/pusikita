'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/24/solid';

export default function DashboardCard({ 
  title, 
  value, 
  previousValue = null,
  icon: Icon,
  color = 'emerald',
  href,
  loading = false 
}) {
  const [isHovered, setIsHovered] = useState(false);
  
  const getColorClasses = (colorName) => {
    const colorMap = {
      emerald: {
        bg: 'bg-emerald-50',
        iconBg: 'bg-emerald-100',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
        hover: 'hover:bg-emerald-100',
        iconColor: 'text-emerald-500'
      },
      blue: {
        bg: 'bg-blue-50',
        iconBg: 'bg-blue-100',
        text: 'text-blue-700',
        border: 'border-blue-200',
        hover: 'hover:bg-blue-100',
        iconColor: 'text-blue-500'
      },
      amber: {
        bg: 'bg-amber-50',
        iconBg: 'bg-amber-100',
        text: 'text-amber-700',
        border: 'border-amber-200',
        hover: 'hover:bg-amber-100',
        iconColor: 'text-amber-500'
      },
      purple: {
        bg: 'bg-purple-50',
        iconBg: 'bg-purple-100',
        text: 'text-purple-700',
        border: 'border-purple-200',
        hover: 'hover:bg-purple-100',
        iconColor: 'text-purple-500'
      },
      rose: {
        bg: 'bg-rose-50',
        iconBg: 'bg-rose-100',
        text: 'text-rose-700',
        border: 'border-rose-200',
        hover: 'hover:bg-rose-100',
        iconColor: 'text-rose-500'
      }
    };
    
    return colorMap[colorName] || colorMap.emerald;
  };
  
  const colorClasses = getColorClasses(color);
  
  // Calculate percentage change
  const calculateChange = () => {
    if (previousValue === null || previousValue === 0) return null;
    return ((value - previousValue) / previousValue) * 100;
  };
  
  const percentChange = calculateChange();
  const isIncrease = percentChange > 0;
  
  // Card component
  const CardContent = () => (
    <div 
      className={`relative rounded-xl border ${colorClasses.border} ${colorClasses.bg} ${colorClasses.hover} transition-all duration-200 shadow-sm h-full overflow-hidden ${isHovered ? 'shadow-md transform -translate-y-1' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 rounded-lg ${colorClasses.iconBg}`}>
            {Icon && <Icon className={`h-6 w-6 ${colorClasses.iconColor}`} />}
          </div>
          
          {percentChange !== null && (
            <div className={`flex items-center text-sm ${isIncrease ? 'text-green-600' : 'text-red-600'}`}>
              {isIncrease ? (
                <ArrowUpIcon className="h-4 w-4 mr-1" />
              ) : (
                <ArrowDownIcon className="h-4 w-4 mr-1" />
              )}
              <span>{Math.abs(percentChange).toFixed(1)}%</span>
            </div>
          )}
        </div>
        
        <div>
          <h3 className="text-lg font-medium text-gray-700">{title}</h3>
          {loading ? (
            <div className="h-8 mt-2 bg-gray-200 animate-pulse rounded-md w-20"></div>
          ) : (
            <p className="text-3xl font-bold mt-2 text-gray-900">{value}</p>
          )}
        </div>
        
        {previousValue !== null && (
          <div className="mt-2 text-sm text-gray-500">
            Periode sebelumnya: {previousValue}
          </div>
        )}
      </div>
      
      {/* Bottom gradient highlight on hover */}
      <div 
        className={`absolute bottom-0 left-0 right-0 h-1 transition-opacity duration-200 ${colorClasses.iconColor} bg-opacity-80 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
      ></div>
    </div>
  );
  
  return href ? (
    <Link href={href}>
      <CardContent />
    </Link>
  ) : (
    <CardContent />
  );
} 