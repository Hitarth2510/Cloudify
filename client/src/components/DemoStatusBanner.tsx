import { motion } from 'framer-motion';
import { Info, X } from 'lucide-react';
import { useState } from 'react';

export function DemoStatusBanner() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -50, opacity: 0 }}
      className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Info size={16} />
          <span className="text-sm font-medium">
            🚀 Demo Mode: Using mock multi-cloud data for hackathon demo
          </span>
        </div>
        <button
          onClick={() => setIsVisible(false)}
          className="text-white hover:text-gray-200 transition-colors"
        >
          <X size={16} />
        </button>
      </div>
      
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 opacity-20 animate-pulse"></div>
    </motion.div>
  );
}