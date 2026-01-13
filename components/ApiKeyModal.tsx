import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 border-t-4 border-yellow-500 animate-bounce-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-yellow-100 rounded-full text-yellow-600">
            <AlertTriangle size={24} />
          </div>
          <h2 className="text-xl font-bold text-gray-900">API Key Missing</h2>
        </div>
        <p className="text-gray-600 mb-6 leading-relaxed">
          The application cannot connect to Gemini. Please ensure <code>process.env.API_KEY</code> is configured correctly in your environment.
        </p>
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-sm text-gray-500 mb-6">
          Without the key, the AI features will mock their responses or fail.
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="w-full bg-slate-900 text-white py-3 rounded-lg font-semibold hover:bg-slate-800 transition-colors"
        >
          Reload Application
        </button>
      </div>
    </div>
  );
};

export default ApiKeyModal;
