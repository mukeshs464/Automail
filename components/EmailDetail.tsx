import React from 'react';
import { Email, EmailCategory, EmailSource } from '../types';
import { 
    AlertOctagon, 
    CheckCircle2, 
    Clock, 
    Bot, 
    ThumbsUp, 
    ThumbsDown, 
    CornerUpLeft, 
    Trash2, 
    Archive,
    Shield,
    CalendarClock,
    ExternalLink,
    Mail
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface EmailDetailProps {
  email: Email | null;
}

const EmailDetail: React.FC<EmailDetailProps> = ({ email }) => {
  if (!email) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 text-slate-400 h-screen">
        <Bot size={64} className="mb-6 opacity-20" />
        <h2 className="text-xl font-medium text-slate-500">Select an email to view AI analysis</h2>
      </div>
    );
  }

  const { analysis } = email;

  // Mock data for a tiny relevance chart in the AI panel
  const chartData = [
    { name: 'Urgency', value: analysis?.priorityScore || 0 },
    { name: 'Relevance', value: analysis?.priorityScore ? Math.min(100, analysis.priorityScore + 10) : 0 },
    { name: 'Risk', value: analysis?.isPrecisionCritical ? 95 : 20 },
  ];

  const handleOpenExternal = () => {
    // Since CSV exports don't contain deep links IDs (EntryID), we construct a search query
    // to find the email in the web client.
    const query = encodeURIComponent(`subject:"${email.subject}"`);
    let url = '';

    if (email.source === EmailSource.GMAIL) {
        url = `https://mail.google.com/mail/u/0/#search/${query}`;
    } else {
        // Default to Office 365 / Outlook Web for business users
        url = `https://outlook.office.com/mail/search?query=${query}`;
    }
    
    window.open(url, '_blank');
  };

  return (
    <div className="flex-1 flex h-screen bg-slate-50 overflow-hidden">
      {/* Main Email Content */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto bg-white shadow-xl z-0 max-w-4xl mx-auto border-x border-gray-200">
        
        {/* Toolbar */}
        <div className="h-16 border-b border-gray-100 flex items-center justify-between px-6 bg-white sticky top-0 z-10">
            <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-gray-100 rounded-full text-gray-500" title="Reply">
                    <CornerUpLeft size={20} />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-full text-gray-500" title="Archive">
                    <Archive size={20} />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-full text-gray-500" title="Delete">
                    <Trash2 size={20} />
                </button>
            </div>
            <div className="flex items-center gap-2">
                <button 
                    onClick={handleOpenExternal}
                    className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
                >
                    <ExternalLink size={16} />
                    Open in {email.source}
                </button>
                <div className="flex items-center gap-2 text-sm text-gray-400 pl-4 border-l border-gray-200">
                    <span>{email.receivedAt.toLocaleString()}</span>
                </div>
            </div>
        </div>

        {/* Email Header */}
        <div className="px-8 py-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-4 leading-tight">{email.subject}</h1>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
                        {email.fromName.charAt(0)}
                    </div>
                    <div>
                        <div className="font-semibold text-gray-900">{email.fromName}</div>
                        <div className="text-sm text-gray-500">{email.from}</div>
                    </div>
                </div>
            </div>
        </div>

        {/* Email Body */}
        <div className="px-8 py-4 text-gray-800 leading-relaxed whitespace-pre-wrap flex-1">
            {email.body}
        </div>
      </div>

      {/* AI Intelligence Panel */}
      <div className="w-[380px] bg-slate-50 border-l border-gray-200 overflow-y-auto flex flex-col h-full">
        <div className="p-5 bg-white border-b border-gray-100 sticky top-0 z-10">
            <div className="flex items-center gap-2 text-indigo-600 mb-1">
                <Bot size={20} />
                <h3 className="font-bold text-sm tracking-wide uppercase">AI Insight</h3>
            </div>
            <p className="text-xs text-gray-500">Gemini 3 Flash Analysis</p>
        </div>

        {analysis ? (
            <div className="p-5 space-y-6">
                
                {/* Critical Alert */}
                {analysis.isPrecisionCritical && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4 shadow-sm animate-fade-in">
                        <div className="flex items-start gap-3">
                            <Shield className="text-red-600 shrink-0" size={20} />
                            <div>
                                <h4 className="font-bold text-red-700 text-sm">Critical Priority</h4>
                                <p className="text-xs text-red-600 mt-1">
                                    Missing this email may have severe consequences. Immediate action recommended.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Summary Card */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Executive Summary</h4>
                    <p className="text-sm text-gray-700 leading-relaxed">
                        {analysis.summary}
                    </p>
                </div>

                {/* Action Items */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-3">Recommended Action</h4>
                    
                    {analysis.suggestedAction ? (
                        <div className="flex items-start gap-3 bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                            <CheckCircle2 className="text-indigo-600 shrink-0 mt-0.5" size={18} />
                            <span className="text-sm text-indigo-900 font-medium">{analysis.suggestedAction}</span>
                        </div>
                    ) : (
                        <div className="text-sm text-gray-500 italic">No specific action required.</div>
                    )}

                    {analysis.deadline && (
                        <div className="mt-3 flex items-center gap-2 text-sm text-orange-600 font-medium">
                            <Clock size={16} />
                            <span>Deadline: {analysis.deadline}</span>
                        </div>
                    )}

                    <button 
                        onClick={handleOpenExternal}
                        className="w-full mt-4 flex items-center justify-center gap-2 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg text-sm font-medium transition-colors"
                    >
                        <Mail size={16} />
                        Go to Email to Act
                    </button>
                </div>

                {/* Categorization */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                     <h4 className="text-xs font-bold text-gray-400 uppercase mb-3">Classification</h4>
                     <div className="flex flex-wrap gap-2">
                        <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs font-medium border border-gray-200">
                            {analysis.category}
                        </span>
                        {analysis.actionRequired && (
                            <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-medium border border-blue-100">
                                Action Required
                            </span>
                        )}
                     </div>
                </div>

                {/* Priority Chart */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                     <h4 className="text-xs font-bold text-gray-400 uppercase mb-3">Priority Metrics</h4>
                     <div className="h-40 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
                                <YAxis hide domain={[0, 100]} />
                                <Tooltip 
                                    cursor={{fill: 'transparent'}}
                                    contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                                />
                                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.value > 80 ? '#ef4444' : '#3b82f6'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                     </div>
                </div>

                {/* Feedback */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <span className="text-xs text-gray-400">Was this analysis helpful?</span>
                    <div className="flex gap-2">
                        <button className="p-1.5 hover:bg-gray-200 rounded text-gray-400 hover:text-gray-600">
                            <ThumbsUp size={14} />
                        </button>
                        <button className="p-1.5 hover:bg-gray-200 rounded text-gray-400 hover:text-gray-600">
                            <ThumbsDown size={14} />
                        </button>
                    </div>
                </div>

            </div>
        ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-400">
                <CalendarClock size={40} className="mb-3 opacity-30" />
                <p className="text-sm">Analysis pending or not available.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default EmailDetail;