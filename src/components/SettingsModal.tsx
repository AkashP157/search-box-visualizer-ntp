import React, { useState, useEffect } from 'react';
import { X, Network, Bot, Save, RotateCcw, Plug, CheckCircle, AlertCircle, Loader2, Settings2 } from 'lucide-react';
import { DEFAULT_INTENT_MAPPING } from '../config/intentMapping';
import { classifyIntent } from '../services/intentService';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

type Tab = 'routing' | 'llm' | 'settings';

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
    const [activeTab, setActiveTab] = useState<Tab>('routing');
    
    // LLM Config State
    const [apiKey, setApiKey] = useState('');
    const [endpoint, setEndpoint] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);

    // Context Settings State
    const [contextEnabled, setContextEnabled] = useState(false);
    const [historyEnabled, setHistoryEnabled] = useState(false);
    const [uxEnabled, setUxEnabled] = useState(false);

    useEffect(() => {
        if (isOpen) {
            // Load from localStorage when opened
            setApiKey(localStorage.getItem('edge_uc_api_key') || '');
            setEndpoint(localStorage.getItem('edge_uc_endpoint') || '');
            setContextEnabled(localStorage.getItem('edge_uc_context_enabled') === 'true');
            setHistoryEnabled(localStorage.getItem('edge_uc_history_enabled') === 'true');
            setUxEnabled(localStorage.getItem('edge_uc_ux_enabled') === 'true');
            setShowSuccess(false);
            setTestStatus('idle');
            setTestMessage(null);
        }
    }, [isOpen]);

    const handleSaveSettings = () => {
        localStorage.setItem('edge_uc_context_enabled', String(contextEnabled));
        localStorage.setItem('edge_uc_history_enabled', String(historyEnabled));
        localStorage.setItem('edge_uc_ux_enabled', String(uxEnabled));
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 1500);
    };
    // Testing State
    const [testStatus, setTestStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [testMessage, setTestMessage] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            // Load from localStorage when opened
            setApiKey(localStorage.getItem('edge_uc_api_key') || '');
            setEndpoint(localStorage.getItem('edge_uc_endpoint') || '');
            setShowSuccess(false);
            setTestStatus('idle');
            setTestMessage(null);
        }
    }, [isOpen]);

    const handleTestConnection = async () => {
        setTestStatus('loading');
        setTestMessage(null);
        
        try {
            // Use current input values if present, otherwise let service fall back to defaults
            // But if user cleared inputs (empty string), we pass empty string to force failure (or should we?)
            // If inputs are empty, we probably want to test the *defaults* if they haven't set anything
            // But usually "Test" implies testing what's in the box.
            
            const config = {
                apiKey: apiKey.trim() || undefined,
                endpoint: endpoint.trim() || undefined
            };

            const result = await classifyIntent("test connection", config);
            
            if (result && result.intent) {
                 setTestStatus('success');
                 setTestMessage("Success! Connected to Azure OpenAI.");
            } else {
                 setTestStatus('error');
                 setTestMessage("Connection failed. Check console for details.");
            }
        } catch (err) {
            setTestStatus('error');
            setTestMessage("Complete failure. API might be unreachable.");
        }
    };

    const handleSave = () => {
        if (apiKey.trim()) localStorage.setItem('edge_uc_api_key', apiKey.trim());
        else localStorage.removeItem('edge_uc_api_key');

        if (endpoint.trim()) localStorage.setItem('edge_uc_endpoint', endpoint.trim());
        else localStorage.removeItem('edge_uc_endpoint');

        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
    };

    const handleReset = () => {
        localStorage.removeItem('edge_uc_api_key');
        localStorage.removeItem('edge_uc_endpoint');
        
        setApiKey('');
        setEndpoint('');
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden text-white">
                
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-slate-700 bg-slate-900/50">
                    <h2 className="text-xl font-semibold">Settings</h2>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-slate-700">
                    <button 
                        onClick={() => setActiveTab('routing')}
                        className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${
                            activeTab === 'routing' 
                            ? 'border-blue-500 text-blue-400 bg-slate-700/30' 
                            : 'border-transparent text-gray-400 hover:text-white hover:bg-slate-700/20'
                        }`}
                    >
                        <div className="flex items-center justify-center space-x-2">
                            <Network className="w-4 h-4" />
                            <span>Intent Routing</span>
                        </div>
                    </button>
                    <button 
                        onClick={() => setActiveTab('llm')}
                        className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${
                            activeTab === 'llm' 
                            ? 'border-blue-500 text-blue-400 bg-slate-700/30' 
                            : 'border-transparent text-gray-400 hover:text-white hover:bg-slate-700/20'
                        }`}
                    >
                        <div className="flex items-center justify-center space-x-2">
                            <Bot className="w-4 h-4" />
                            <span>LLM Config</span>
                        </div>
                    </button>
                    <button 
                        onClick={() => setActiveTab('settings')}
                        className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${
                            activeTab === 'settings' 
                            ? 'border-blue-500 text-blue-400 bg-slate-700/30' 
                            : 'border-transparent text-gray-400 hover:text-white hover:bg-slate-700/20'
                        }`}
                    >
                        <div className="flex items-center justify-center space-x-2">
                            <Settings2 className="w-4 h-4" />
                            <span>Settings</span>
                        </div>
                    </button>
                </div>
                
                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {activeTab === 'settings' && (
                        <div className="space-y-6 animate-fadeIn">
                             <div className="bg-slate-700/30 p-4 rounded-lg border border-slate-600">
                                <h3 className="text-sm font-medium text-white mb-2">Contextual Routing</h3>
                                <p className="text-gray-400 text-xs mb-4">
                                    When enabled, the system will look at your active browser tab (URL and Title) to better understand your intent.
                                    <br/><br/>
                                    <em>Example: Asking "summarize" while reading a PDF will route to Copilot, but "summarize" on an empty tab might search regarding summarization tools.</em>
                                </p>
                                
                                <div className="flex items-center space-x-3">
                                    <button 
                                        onClick={() => setContextEnabled(!contextEnabled)}
                                        className={`w-12 h-6 rounded-full transition-colors relative ${
                                            contextEnabled ? 'bg-blue-600' : 'bg-slate-600'
                                        }`}
                                    >
                                        <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                                            contextEnabled ? 'translate-x-6' : 'translate-x-0'
                                        }`} />
                                    </button>
                                    <span className="text-sm font-medium text-gray-200">
                                        {contextEnabled ? 'Enabled' : 'Disabled'}
                                    </span>
                                </div>
                             </div>

                             <div className="bg-slate-700/30 p-4 rounded-lg border border-slate-600">
                                <h3 className="text-sm font-medium text-white mb-2">Browsing History Preferences</h3>
                                <p className="text-gray-400 text-xs mb-4">
                                    When enabled, we analyze your last 30 days of browsing history to understand if you prefer Search Engines (Bing/Google) or AI Tools (Copilot/ChatGPT). 
                                    <br/><br/>
                                    <em>This "User Preference Signal" is used to resolve ambiguous queries where the intent isn't clear.</em>
                                </p>
                                
                                <div className="flex items-center space-x-3">
                                    <button 
                                        onClick={() => setHistoryEnabled(!historyEnabled)}
                                        className={`w-12 h-6 rounded-full transition-colors relative ${
                                            historyEnabled ? 'bg-blue-600' : 'bg-slate-600'
                                        }`}
                                    >
                                        <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                                            historyEnabled ? 'translate-x-6' : 'translate-x-0'
                                        }`} />
                                    </button>
                                    <span className="text-sm font-medium text-gray-200">
                                        {historyEnabled ? 'Enabled' : 'Disabled'}
                                    </span>
                                </div>
                             </div>

                             <div className="flex justify-end pt-4">
                                 <button 
                                    onClick={handleSaveSettings}
                                    className={`flex items-center space-x-2 px-6 py-2 rounded-lg font-medium transition-all ${
                                        showSuccess 
                                        ? 'bg-green-600 text-white' 
                                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                                    }`}
                                >
                                    {showSuccess ? (
                                        <span>Saved!</span>
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4" />
                                            <span>Save Changes</span>
                                        </>
                                    )}
                                </button>
                             </div>
                        </div>
                    )}
                    
                    {activeTab === 'routing' && (
                        <div className="space-y-4 animate-fadeIn">
                            {/* UX Toggle Section */}
                            <div className="bg-slate-700/50 p-4 rounded-xl border border-slate-600 space-y-4 mb-4">
                                <h3 className="text-white font-medium flex items-center">
                                    <Settings2 className="w-4 h-4 mr-2" />
                                    Experience Settings
                                </h3>
                                
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <span className="text-gray-200 text-sm block">User-Facing UX Tag</span>
                                            <span className="text-gray-400 text-xs block">Show interactive tag instead of debug pills</span>
                                        </div>
                                        <button 
                                            onClick={() => setUxEnabled(!uxEnabled)}
                                            className={`w-12 h-6 rounded-full transition-colors relative ${
                                                uxEnabled ? 'bg-blue-600' : 'bg-slate-600'
                                            }`}
                                        >
                                            <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                                                uxEnabled ? 'left-7' : 'left-1'
                                            }`} />
                                        </button>
                                    </div>
                                </div>
                                <div className="pt-2 border-t border-slate-600/50 flex justify-end">
                                    <button 
                                        onClick={handleSaveSettings}
                                        className="text-xs text-blue-300 hover:text-blue-200"
                                    >
                                        Save UX Preference
                                    </button>
                                </div>
                            </div>

                            <p className="text-gray-400 text-sm mb-4">
                                This mapping determines whether a user query is routed to the Search engine or the Copilot chat agent based on the detected intent.
                            </p>
                            
                            <div className="grid gap-3">
                                {Object.entries(DEFAULT_INTENT_MAPPING).map(([intent, destination]) => (
                                    <div key={intent} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg border border-slate-600/50 hover:bg-slate-700 transition-colors">
                                        <span className="text-sm font-medium text-gray-200">{intent}</span>
                                        <div className={`px-3 py-1 rounded-full text-xs font-bold w-20 text-center ${
                                            destination === 'SEARCH' 
                                            ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' 
                                            : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                                        }`}>
                                            {destination}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'llm' && (
                        <div className="space-y-6 animate-fadeIn">
                             <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-lg">
                                <p className="text-sm text-blue-200">
                                    Override the built-in demo credentials with your own Azure OpenAI service details. 
                                    Leave blank to use defaults.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">
                                        Azure OpenAI Endpoint
                                    </label>
                                    <input 
                                        type="text" 
                                        value={endpoint}
                                        onChange={(e) => setEndpoint(e.target.value)}
                                        placeholder="https://your-resource.openai.azure.com/..."
                                        className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Full URL including deployment and api-version</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">
                                        API Key
                                    </label>
                                    <input 
                                        type="password" 
                                        value={apiKey}
                                        onChange={(e) => setApiKey(e.target.value)}
                                        placeholder="sk-..."
                                        className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                </div>
                            </div>
                            
                            {/* Test Result Message */}
                            {testStatus !== 'idle' && (
                                <div className={`p-3 rounded-lg flex items-start space-x-2 text-sm ${
                                    testStatus === 'success' 
                                        ? 'bg-green-500/10 text-green-300 border border-green-500/20' 
                                        : testStatus === 'error'
                                        ? 'bg-red-500/10 text-red-300 border border-red-500/20'
                                        : 'bg-blue-500/10 text-blue-300'
                                }`}>
                                    {testStatus === 'loading' && <Loader2 className="w-4 h-4 animate-spin mt-0.5" />}
                                    {testStatus === 'success' && <CheckCircle className="w-4 h-4 mt-0.5" />}
                                    {testStatus === 'error' && <AlertCircle className="w-4 h-4 mt-0.5" />}
                                    <span>
                                        {testStatus === 'loading' ? "Testing connection..." : testMessage}
                                    </span>
                                </div>
                            )}

                            <div className="flex items-center justify-between pt-4 border-t border-slate-700">
                                <div className="flex space-x-2">
                                     <button 
                                        onClick={handleReset}
                                        className="flex items-center space-x-2 text-sm text-gray-400 hover:text-white transition-colors px-2 py-2"
                                        title="Reset to defaults"
                                    >
                                        <RotateCcw className="w-4 h-4" />
                                    </button>
                                    
                                    <button 
                                        onClick={handleTestConnection}
                                        disabled={testStatus === 'loading'}
                                        className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium bg-slate-700 hover:bg-slate-600 text-white transition-colors disabled:opacity-50"
                                    >
                                        <Plug className="w-4 h-4" />
                                        <span>Test Connection</span>
                                    </button>
                                </div>
                                
                                <button 
                                    onClick={handleSave}
                                    className={`flex items-center space-x-2 px-6 py-2 rounded-lg font-medium transition-all ${
                                        showSuccess 
                                        ? 'bg-green-600 text-white' 
                                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                                    }`}
                                >
                                    {showSuccess ? (
                                        <span>Saved!</span>
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4" />
                                            <span>Save Configuration</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                
                {activeTab === 'routing' && (
                    <div className="p-4 border-t border-slate-700 bg-slate-900/50 text-right">
                        <button onClick={onClose} className="px-4 py-2 bg-white text-slate-900 rounded-lg font-medium hover:bg-gray-200 transition-colors">
                            Done
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
