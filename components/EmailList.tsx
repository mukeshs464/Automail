import React from 'react';
import { Email, EmailCategory } from '../types';
import { Mail, Star, AlertTriangle, Clock } from 'lucide-react';

interface EmailListProps {
  emails: Email[];
  selectedEmailId: string | null;
  onSelect: (id: string) => void;
}

const getCategoryColor = (category?: EmailCategory) => {
  switch (category) {
    case EmailCategory.URGENT: return 'bg-red-100 text-red-700 border-red-200';
    case EmailCategory.APPROVAL_REQUIRED: return 'bg-green-100 text-green-700 border-green-200';
    case EmailCategory.INFORMATION: return 'bg-blue-50 text-blue-700 border-blue-200';
    case EmailCategory.MEETING: return 'bg-purple-100 text-purple-700 border-purple-200';
    case EmailCategory.SPAM_LOW_PRIORITY: return 'bg-gray-100 text-gray-500 border-gray-200';
    default: return 'bg-gray-50 text-gray-600 border-gray-200';
  }
};

const EmailList: React.FC<EmailListProps> = ({ emails, selectedEmailId, onSelect }) => {
  if (emails.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-white border-r border-gray-200 h-screen">
        <Mail size={48} className="mb-4 opacity-50" />
        <p>No emails in this category.</p>
      </div>
    );
  }

  return (
    <div className="w-96 flex-shrink-0 bg-white border-r border-gray-200 h-screen overflow-y-auto flex flex-col">
      <div className="p-4 border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur z-10">
        <h2 className="font-semibold text-gray-800">Inbox</h2>
        <p className="text-xs text-gray-500">{emails.length} conversations</p>
      </div>
      
      <div className="divide-y divide-gray-100">
        {emails.map((email) => {
          const isSelected = selectedEmailId === email.id;
          const isProcessing = email.isProcessing;
          
          return (
            <div
              key={email.id}
              onClick={() => onSelect(email.id)}
              className={`p-4 cursor-pointer transition-all hover:bg-gray-50 relative group ${
                isSelected ? 'bg-blue-50/60 border-l-4 border-blue-600' : 'border-l-4 border-transparent'
              } ${!email.isRead ? 'bg-white' : 'bg-slate-50/50'}`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className={`text-sm font-semibold truncate pr-2 ${!email.isRead ? 'text-gray-900' : 'text-gray-600'}`}>
                  {email.fromName}
                </span>
                <span className="text-xs text-gray-400 whitespace-nowrap">
                  {email.receivedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              
              <div className="flex items-center gap-2 mb-1.5">
                <span className={`text-xs px-1.5 py-0.5 rounded border ${
                    email.source === 'Gmail' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-blue-50 text-blue-600 border-blue-100'
                }`}>
                    {email.source}
                </span>
                 {email.analysis?.isPrecisionCritical && (
                    <span className="flex items-center gap-1 text-[10px] font-bold bg-red-600 text-white px-1.5 py-0.5 rounded shadow-sm animate-pulse">
                        <AlertTriangle size={10} /> CRITICAL
                    </span>
                 )}
              </div>

              <h3 className={`text-sm mb-1 leading-snug ${!email.isRead ? 'font-medium text-gray-800' : 'text-gray-500'}`}>
                {email.subject}
              </h3>
              
              <p className="text-xs text-gray-400 line-clamp-2">
                {email.body}
              </p>

              {email.analysis && (
                <div className="mt-3 flex flex-wrap gap-2">
                    <span className={`text-[10px] px-2 py-1 rounded-full border font-medium ${getCategoryColor(email.analysis.category)}`}>
                        {email.analysis.category}
                    </span>
                    {email.analysis.priorityScore > 80 && (
                        <span className="text-[10px] px-2 py-1 rounded-full bg-orange-100 text-orange-700 font-medium flex items-center gap-1">
                            <Clock size={10} /> Urgent
                        </span>
                    )}
                </div>
              )}

              {isProcessing && (
                 <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                 </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EmailList;
