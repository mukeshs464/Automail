import React, { useState, useEffect, useMemo } from 'react';
import { MOCK_EMAILS } from './constants';
import { Email, EmailCategory, AppState, EmailSource } from './types';
import Sidebar from './components/Sidebar';
import EmailList from './components/EmailList';
import EmailDetail from './components/EmailDetail';
import { batchAnalyzeEmails, analyzeEmail } from './services/geminiService';
import ApiKeyModal from './components/ApiKeyModal';
import AddEmailModal from './components/AddEmailModal';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    emails: MOCK_EMAILS,
    selectedEmailId: null,
    filter: 'All',
    isProcessingAll: false,
  });

  const [hasApiKey, setHasApiKey] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Check for API key on mount
  useEffect(() => {
    if (!process.env.API_KEY) {
      console.warn("API Key is missing!");
      setHasApiKey(false);
    }
  }, []);

  const handleRefresh = async () => {
    setState(prev => ({ ...prev, isProcessingAll: true }));
    
    // Set processing flag on all unprocessed emails
    const emailsToProcess = state.emails.filter(e => !e.analysis);
    
    if (emailsToProcess.length === 0) {
        setState(prev => ({ ...prev, isProcessingAll: false }));
        return;
    }
    
    // Visually indicate processing
    setState(prev => ({
        ...prev,
        emails: prev.emails.map(e => (!e.analysis ? { ...e, isProcessing: true } : e))
    }));

    try {
        const results = await batchAnalyzeEmails(emailsToProcess);
        
        setState(prev => ({
            ...prev,
            emails: prev.emails.map(email => {
                if (results.has(email.id)) {
                    return {
                        ...email,
                        analysis: results.get(email.id),
                        isProcessing: false
                    };
                }
                return { ...email, isProcessing: false };
            }),
            isProcessingAll: false
        }));
    } catch (e) {
        console.error("Batch processing failed", e);
        setState(prev => ({ 
            ...prev, 
            isProcessingAll: false,
            emails: prev.emails.map(e => ({...e, isProcessing: false}))
        }));
    }
  };

  const handleAddEmail = async (data: { from: string; subject: string; body: string; source: EmailSource }) => {
    const newEmail: Email = {
      id: Date.now().toString(),
      source: data.source,
      from: data.from.includes('<') ? data.from.split('<')[1].replace('>', '') : data.from,
      fromName: data.from.includes('<') ? data.from.split('<')[0].trim() : data.from,
      subject: data.subject,
      body: data.body,
      receivedAt: new Date(),
      isRead: false,
      isProcessing: true,
    };

    // Add to state immediately
    setState(prev => ({
      ...prev,
      emails: [newEmail, ...prev.emails],
      selectedEmailId: newEmail.id,
      filter: 'All', // Switch to All to see the new email
    }));

    // Trigger Analysis
    try {
      const analysis = await analyzeEmail(newEmail);
      setState(prev => ({
        ...prev,
        emails: prev.emails.map(e => e.id === newEmail.id ? { ...e, analysis, isProcessing: false } : e)
      }));
    } catch (error) {
      console.error("Single email analysis failed", error);
      setState(prev => ({
        ...prev,
        emails: prev.emails.map(e => e.id === newEmail.id ? { ...e, isProcessing: false } : e)
      }));
    }
  };

  const handleBulkAdd = async (importedEmails: Partial<Email>[]) => {
      // Convert partials to full emails with IDs
      const newEmails: Email[] = importedEmails.map((partial, index) => ({
          id: `imported-${Date.now()}-${index}`,
          source: partial.source || EmailSource.OUTLOOK,
          from: partial.from || 'Unknown',
          fromName: partial.fromName || 'Unknown',
          subject: partial.subject || '(No Subject)',
          body: partial.body || '',
          receivedAt: partial.receivedAt || new Date(),
          isRead: false,
          isProcessing: false, // Don't process immediately to avoid UI freeze, let user trigger or batch logic handle it
      }));

      // Merge with existing
      setState(prev => ({
          ...prev,
          emails: [...newEmails, ...prev.emails],
          filter: 'All'
      }));

      // Trigger Batch Analysis automatically for better UX
      // Note: We delay slightly to allow UI to render the list first
      setTimeout(() => {
          handleRefresh();
      }, 500);
  };

  // Run initial analysis on mount for a few emails to populate the view
  useEffect(() => {
      if (hasApiKey) {
          handleRefresh();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasApiKey]);

  const filteredEmails = useMemo(() => {
    let filtered = state.emails;
    
    if (state.filter !== 'All') {
        if (state.filter === EmailCategory.URGENT) {
            // Include critical emails in urgent filter regardless of category
            filtered = filtered.filter(e => e.analysis?.category === EmailCategory.URGENT || e.analysis?.isPrecisionCritical);
        } else {
            filtered = filtered.filter(e => e.analysis?.category === state.filter);
        }
    }
    
    // Sort: Critical & Urgent first, then by date
    return filtered.sort((a, b) => {
        const aScore = (a.analysis?.isPrecisionCritical ? 1000 : 0) + (a.analysis?.priorityScore || 0);
        const bScore = (b.analysis?.isPrecisionCritical ? 1000 : 0) + (b.analysis?.priorityScore || 0);
        if (aScore !== bScore) return bScore - aScore;
        return b.receivedAt.getTime() - a.receivedAt.getTime();
    });
  }, [state.emails, state.filter]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {
        'All': state.emails.length,
        [EmailCategory.URGENT]: 0,
        [EmailCategory.APPROVAL_REQUIRED]: 0,
        [EmailCategory.INFORMATION]: 0,
        [EmailCategory.SPAM_LOW_PRIORITY]: 0,
    };

    state.emails.forEach(e => {
        if (e.analysis?.category && c[e.analysis.category] !== undefined) {
            c[e.analysis.category]++;
        }
        // Double count criticals in Urgent for visibility
        if (e.analysis?.isPrecisionCritical && e.analysis.category !== EmailCategory.URGENT) {
            c[EmailCategory.URGENT]++;
        }
    });
    return c;
  }, [state.emails]);

  const selectedEmail = useMemo(() => 
    state.emails.find(e => e.id === state.selectedEmailId) || null
  , [state.emails, state.selectedEmailId]);

  return (
    <div className="flex h-screen w-full bg-slate-50">
      <ApiKeyModal isOpen={!hasApiKey} />
      
      <AddEmailModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAdd={handleAddEmail} 
        onBulkAdd={handleBulkAdd}
      />

      <Sidebar 
        currentFilter={state.filter} 
        setFilter={(filter) => setState(prev => ({ ...prev, filter, selectedEmailId: null }))}
        counts={counts}
        onRefresh={handleRefresh}
        isProcessing={state.isProcessingAll}
        onOpenAddModal={() => setIsAddModalOpen(true)}
      />
      
      <div className="flex flex-1 overflow-hidden">
        <EmailList 
            emails={filteredEmails} 
            selectedEmailId={state.selectedEmailId}
            onSelect={(id) => setState(prev => ({ ...prev, selectedEmailId: id }))}
        />
        
        <EmailDetail email={selectedEmail} />
      </div>
    </div>
  );
};

export default App;
