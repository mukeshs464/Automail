import React, { useState, useRef } from 'react';
import { X, Plus, Upload, FileText, CheckCircle, FileWarning } from 'lucide-react';
import { EmailSource } from '../types';
import { parseCSV } from '../services/csvParser';

interface AddEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (emailData: { from: string; subject: string; body: string; source: EmailSource }) => void;
  onBulkAdd: (emails: any[]) => void;
}

const AddEmailModal: React.FC<AddEmailModalProps> = ({ isOpen, onClose, onAdd, onBulkAdd }) => {
  const [activeTab, setActiveTab] = useState<'manual' | 'bulk'>('bulk');
  const [isDragOver, setIsDragOver] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    from: '',
    subject: '',
    body: '',
    source: EmailSource.OUTLOOK,
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.from && formData.subject && formData.body) {
      onAdd(formData);
      setFormData({ from: '', subject: '', body: '', source: EmailSource.OUTLOOK });
      onClose();
    }
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const file = files[0];

    // Explicit check for PST to give helpful feedback
    if (file.name.toLowerCase().endsWith('.pst')) {
        alert("PST files are binary and cannot be read directly by the browser. Please export as 'Comma Separated Values (CSV)' from Outlook.");
        return;
    }
    
    if (file.type !== 'text/csv' && !file.name.toLowerCase().endsWith('.csv')) {
        alert("Please upload a CSV file.");
        return;
    }

    setIsParsing(true);
    try {
        const parsedEmails = await parseCSV(file);
        if (parsedEmails.length === 0) {
             alert("No emails found in CSV. Please ensure you exported the correct folder.");
        } else {
             onBulkAdd(parsedEmails);
             onClose();
        }
    } catch (error) {
        console.error("Failed to parse CSV", error);
        alert("Error parsing CSV. Please check the format.");
    } finally {
        setIsParsing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Plus size={20} className="text-blue-600" />
            Import Emails
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
            <button 
                onClick={() => setActiveTab('bulk')}
                className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'bulk' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' : 'text-gray-500 hover:text-gray-700'}`}
            >
                Bulk Import (CSV)
            </button>
            <button 
                onClick={() => setActiveTab('manual')}
                className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'manual' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' : 'text-gray-500 hover:text-gray-700'}`}
            >
                Manual Entry
            </button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          
          {activeTab === 'bulk' ? (
              <div className="space-y-6">
                 <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm text-blue-800">
                    <h4 className="font-bold flex items-center gap-2 mb-2">
                        <CheckCircle size={16} /> How to export from Outlook:
                    </h4>
                    <ol className="list-decimal pl-5 space-y-2 text-blue-700/80">
                        <li>Go to <strong>File</strong> &gt; <strong>Open & Export</strong> &gt; <strong>Import/Export</strong></li>
                        <li>Select <strong>Export to a file</strong>.</li>
                        <li>
                            <span className="font-bold text-red-600 bg-red-50 px-1 rounded">Do NOT select Outlook Data File (.pst)</span>
                            <br />
                            Select <strong>Comma Separated Values</strong> (CSV) instead.
                        </li>
                        <li>Select your <strong>Inbox</strong> and save the file.</li>
                    </ol>
                 </div>

                 <div 
                    className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                        isDragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                    }`}
                    onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setIsDragOver(false);
                        handleFileUpload(e.dataTransfer.files);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                 >
                    <input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden" 
                        accept=".csv"
                        onChange={(e) => handleFileUpload(e.target.files)}
                    />
                    
                    {isParsing ? (
                        <div className="flex flex-col items-center animate-pulse">
                            <Upload size={40} className="text-blue-500 mb-4" />
                            <p className="font-semibold text-gray-700">Parsing emails...</p>
                        </div>
                    ) : (
                        <>
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <FileText size={32} className="text-gray-400" />
                            </div>
                            <h3 className="font-semibold text-gray-800 mb-1">Click to upload or drag CSV</h3>
                            <div className="flex items-center gap-2 text-xs text-gray-500 mt-2 bg-gray-100 px-2 py-1 rounded">
                                <FileWarning size={12} className="text-orange-500" />
                                <span>.PST files are not supported</span>
                            </div>
                        </>
                    )}
                 </div>
              </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Source</label>
                    <select 
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.source}
                    onChange={(e) => setFormData({...formData, source: e.target.value as EmailSource})}
                    >
                    <option value={EmailSource.OUTLOOK}>Outlook</option>
                    <option value={EmailSource.GMAIL}>Gmail</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">From (Name/Email)</label>
                    <input 
                    type="text" 
                    required
                    placeholder="e.g. Boss <boss@work.com>"
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.from}
                    onChange={(e) => setFormData({...formData, from: e.target.value})}
                    />
                </div>
                </div>

                <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Subject</label>
                <input 
                    type="text" 
                    required
                    placeholder="Paste subject line..."
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                />
                </div>

                <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Email Body</label>
                <textarea 
                    required
                    rows={8}
                    placeholder="Paste the full email body content here..."
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                    value={formData.body}
                    onChange={(e) => setFormData({...formData, body: e.target.value})}
                />
                </div>

                <div className="pt-2">
                <button 
                    type="submit"
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
                >
                    <Plus size={18} />
                    Add Email
                </button>
                </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddEmailModal;