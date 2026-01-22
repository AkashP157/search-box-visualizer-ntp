import React, { useState, useEffect } from 'react';
import { Mic, Plus, Loader2, ArrowRight, Sparkles, X, Search } from 'lucide-react';
import { classifyIntent, type TabContext, type UserPreferences } from '../services/intentService';
import { DEFAULT_INTENT_MAPPING, UX_INTENT_MAPPING } from '../config/intentMapping';

interface SearchBoxProps {
    onIntentDetected?: (intent: string | null) => void;
}

// Helper to get real browser history/context if running as extension
async function getRealBrowserContext(): Promise<TabContext | null> {
    // Check if Chrome/Edge API is available
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const chromeApi = (window as any).chrome;
    
    if (chromeApi && chromeApi.history && chromeApi.history.search) {
        try {
            // Get the last visited page
            const results = await chromeApi.history.search({ text: '', maxResults: 2 });
            if (results && results.length > 0) {
                 // Usually History API filters out chrome:// pages, so [0] is likely the last real site.
                 const lastPage = results[0];
                 if (lastPage.url && lastPage.title) {
                     return {
                         title: lastPage.title,
                         url: lastPage.url
                     };
                 }
            }
        } catch (e) {
            console.error("Failed to fetch extension history for context:", e);
        }
    }
    return null;
}

// Helper to calculate User Preferences based on 30-day history
async function getBrowsingPreferences(): Promise<UserPreferences | null> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const chromeApi = (window as any).chrome;
    
    if (chromeApi && chromeApi.history && chromeApi.history.search) {
        try {
            // 30 days in milliseconds
            const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
            
            // Search specifically for search engines and AI tools to save processing
            // Note: history.search text query is broad, we filter later for precision
            const results = await chromeApi.history.search({ 
                text: '', 
                startTime: thirtyDaysAgo, 
                maxResults: 10000 
            });

            let searchCount = 0;
            let aiCount = 0;

            const SEARCH_DOMAINS = ['bing.com/search', 'google.com/search', 'duckduckgo.com'];
            const AI_DOMAINS = ['copilot.microsoft.com', 'chatgpt.com', 'claude.ai', 'gemini.google.com'];

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            results.forEach((item: any) => {
                const url = item.url?.toLowerCase() || '';
                
                if (SEARCH_DOMAINS.some(d => url.includes(d))) {
                    searchCount++;
                } else if (AI_DOMAINS.some(d => url.includes(d))) {
                    aiCount++;
                }
            });

            const total = searchCount + aiCount;
            if (total === 0) return { searchRatio: 0.5, aiRatio: 0.5 }; // Neutral default

            return {
                searchRatio: parseFloat((searchCount / total).toFixed(2)),
                aiRatio: parseFloat((aiCount / total).toFixed(2))
            };

        } catch (e) {
            console.error("Failed to fetch preferences:", e);
        }
    }
    return null;
}

export const SearchBox: React.FC<SearchBoxProps> = ({ onIntentDetected }) => {
    const [inputValue, setInputValue] = useState("");
    const [detectedIntent, setDetectedIntent] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    
    // Context & History State
    const [contextEnabled, setContextEnabled] = useState(false);
    const [historyEnabled, setHistoryEnabled] = useState(false);
    const [uxEnabled, setUxEnabled] = useState(false);
    
    // New Feature: Interactive Tag State
    const [tagOverrideRemoved, setTagOverrideRemoved] = useState(false);

    // Check settings on mount/focus
    useEffect(() => {
        const checkSettings = () => {
            setContextEnabled(localStorage.getItem('edge_uc_context_enabled') === 'true');
            setHistoryEnabled(localStorage.getItem('edge_uc_history_enabled') === 'true');
            setUxEnabled(localStorage.getItem('edge_uc_ux_enabled') === 'true');
        };
        checkSettings();
        window.addEventListener('focus', checkSettings);
        return () => window.removeEventListener('focus', checkSettings);
    }, []);

    // Reset tag override when input is cleared
    useEffect(() => {
        if (!inputValue.trim()) {
            setTagOverrideRemoved(false);
        }
    }, [inputValue]);

    // Voice State
    const [isListening, setIsListening] = useState(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognitionRef = React.useRef<any>(null);
    const isListeningRef = React.useRef(false); 
    const baseTextRef = React.useRef(""); 
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [useMockVoice, setUseMockVoice] = useState(false);

    // One-time setup
    useEffect(() => {
        // Compatibility check for both standard and webkit prefixed API
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.error("Web Speech API is NOT supported in this browser.");
            setUseMockVoice(true); // Fallback if not supported
            return;
        }

        const recognition = new SpeechRecognition();
        
        // Use continuous mode to maintain a single stable connection
        recognition.continuous = true; 
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            console.log("🎤 Voice Recognition STARTED");
            setIsListening(true);
            isListeningRef.current = true;
            setErrorMessage(null);
        };

        recognition.onend = () => {
            console.log("🔕 Voice Recognition ENDED");
            setIsListening(false);
            isListeningRef.current = false;
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onerror = (event: any) => {
             console.error("❌ Voice Recognition ERROR:", event.error);
             
             if (event.error === 'not-allowed') {
                 setErrorMessage("Microphone blocked.");
             } else if (event.error === 'network') {
                 setErrorMessage("Speech API blocked. using Demo Mode.");
                 setUseMockVoice(true);
             } else {
                 setErrorMessage(event.error);
             }
             // Do not attempt auto-restart on error to avoid loops
             setIsListening(false);
             isListeningRef.current = false;
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onresult = (event: any) => {
            // Reconstruct the full transcript from the current session
            let sessionTranscript = '';
            for (let i = 0; i < event.results.length; ++i) {
                sessionTranscript += event.results[i][0].transcript;
            }

            // Append session text to the base text (what was there before we hit record)
            const spacer = baseTextRef.current && sessionTranscript ? ' ' : '';
            setInputValue(baseTextRef.current + spacer + sessionTranscript);
        };

        recognitionRef.current = recognition;
        
        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
        };
    }, []);

    const toggleListening = () => {
        // Fallback or Mock Mode
        if (useMockVoice || !recognitionRef.current) {
            if (isListening) return; // Already "mocking"
            
            setIsListening(true);
            setErrorMessage(null);
            
            const demoPhrase = "Help me plan a 5k run for beginners";
            let i = 0;
            // Clear or append? Let's just append or clear for demo.
            setInputValue(""); 
            
            const interval = setInterval(() => {
                setInputValue(prev => prev + demoPhrase.charAt(i));
                i++;
                if (i >= demoPhrase.length) {
                    clearInterval(interval);
                    setIsListening(false);
                }
            }, 50); // Typing speed
            return;
        }

        if (isListening) {
            recognitionRef.current.stop();
        } else {
            setErrorMessage(null);
            // Snapshot current text as the "base" before starting new speech
            baseTextRef.current = inputValue; 
            
            try {
                recognitionRef.current.start();
            } catch (err) {
                console.error("Failed to start:", err);
            }
        }
    };
    
    useEffect(() => {
        // Debounce timer
        const timer = setTimeout(() => {
            if (inputValue.trim().length > 0) { // Trigger for any meaningful input
                fetchIntent(inputValue);
            } else {
                setDetectedIntent(null);
                if (onIntentDetected) onIntentDetected(null);
            }
        }, 500); // 500ms debounce

        return () => clearTimeout(timer);
    }, [inputValue, contextEnabled, historyEnabled]); 

    const fetchIntent = async (query: string) => {
        setIsLoading(true);
        setDetectedIntent(null);
        if (onIntentDetected) onIntentDetected(null);

        // 1. Context Signal (Active Tab)
        let activeContext: TabContext | null = null;
        if (contextEnabled) {
            activeContext = await getRealBrowserContext();
            if (activeContext) {
                console.log("Contextual Routing - Active Tab:", activeContext);
            }
        } else {
            console.log("Contextual Routing - Context DISABLED");
        }

        // 2. User Preference Signal (Browsing History)
        let userPrefs: UserPreferences | undefined = undefined;
        if (historyEnabled) {
            // Check provided helper exists (it was added in prev step) or define it here if I missed it?
            // I added it in Step 1, so it is available in scope.
            const prefs = await getBrowsingPreferences();
            if (prefs) {
                console.log("Contextual Routing - User Preferences:", prefs);
                userPrefs = prefs;
            }
        } else {
            console.log("Contextual Routing - History Preferences DISABLED");
        }

        try {
            // Pass all signals to the classifier
            // Signature: classifyIntent(query, config?, context?, prefs?)
            const result = await classifyIntent(query, undefined, activeContext || undefined, userPrefs);
            console.log("Classified Intent Result:", result);
            
            if (result && result.intent) {
                // Handle both string and array responses
                const mainIntent = Array.isArray(result.intent) 
                    ? result.intent[0] 
                    : result.intent;
                
                setDetectedIntent(mainIntent);
                if (onIntentDetected) onIntentDetected(mainIntent);
            }
        } catch (error) {
            console.error("Error fetching intent:", error);
            setDetectedIntent("Error detecting intent");
        } finally {
            setIsLoading(false);
        }
    };

    // Calculate Destination (Old UX vs New UX)
    const getDestinationConfig = () => {
        if (!detectedIntent) {
            // Default when typing but no intent detected yet
            if (uxEnabled) {
               return { destination: 'search', label: 'Search' };
            }
            return null;
        }

        if (uxEnabled) {
            // New UX: Use the Policy Mapping
            const mapping = UX_INTENT_MAPPING[detectedIntent];
            if (mapping) {
                // Check if user has opted out of the auto-tag
                if (tagOverrideRemoved) {
                     return { destination: 'search', label: 'Search' };
                }
                return { 
                    destination: mapping.policy_label, 
                    label: mapping.user_facing_label 
                };
            }
            // Fallback
            return { destination: 'search', label: 'Search' }; 
        } else {
            // Old UX: Use Default Mapping
            const dest = DEFAULT_INTENT_MAPPING[detectedIntent];
            return dest ? { destination: dest, label: dest } : null;
        }
    };

    const config = getDestinationConfig();

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && inputValue.trim()) {
            // Determine final URL based on calculated config
            const dest = config?.destination?.toLowerCase() || 'search';
            
            if (dest === 'search') {
                window.open(`https://www.bing.com/search?q=${encodeURIComponent(inputValue)}`, '_blank');
            } else if (dest === 'copilot') {
                window.open(`https://copilot.microsoft.com/?q=${encodeURIComponent(inputValue)}`, '_blank');
            } else {
                 // Default to search if no intent or unknown
                 window.open(`https://www.bing.com/search?q=${encodeURIComponent(inputValue)}`, '_blank');
            }
        }
    };

    return (
        <div className="w-full max-w-3xl relative group">
            <div className="bg-white rounded-3xl p-4 shadow-lg flex flex-col space-y-4">
                <div className="flex items-center space-x-2 text-gray-500">
                    <input 
                        type="text" 
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Message Copilot or @ mention a tab"
                        className="bg-transparent border-none outline-none flex-1 text-gray-800 placeholder-gray-400 text-lg"
                    />
                    <Mic 
                        className={`w-5 h-5 cursor-pointer hover:text-gray-600 transition-colors ${isListening ? 'text-red-500 animate-pulse' : 'text-gray-400'}`}
                        onClick={toggleListening}
                    />
                </div>
                <div className="flex items-center space-x-3 h-8">
                    <button className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-sm text-gray-700 flex items-center transition-colors">
                        <Plus className="w-4 h-4 mr-1" /> Smart
                    </button>
                    
                    {/* Loading Spinner */}
                    {isLoading && (
                        <div className="flex items-center text-gray-400 text-sm animate-fadeIn">
                             <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                             <span>Thinking...</span>
                        </div>
                    )}

                    {/* NEW UX: User Facing Tag */}
                    {!isLoading && uxEnabled && inputValue.trim().length > 0 && config && (
                        <div 
                            className={`group/tag relative px-3 py-1.5 rounded-full text-sm font-medium flex items-center shadow-sm cursor-default transition-all duration-200 select-none ${
                                config.label.includes('Copilot') 
                                    ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700' 
                                    : 'bg-gray-100 text-gray-600'
                            }`}
                        >
                            <div className="relative w-4 h-4 mr-2 flex items-center justify-center">
                                {/* Default Icon */}
                                <div className={`absolute inset-0 flex items-center justify-center transition-all duration-200 ${
                                    config.label !== 'Search' ? 'group-hover/tag:opacity-0 group-hover/tag:scale-75' : ''
                                }`}>
                                     {config.label.includes('Copilot') 
                                        ? <Sparkles className="w-4 h-4 text-indigo-500" /> 
                                        : <Search className="w-4 h-4 text-gray-500" />
                                     }
                                </div>

                                {/* Remove Icon (X) - Replaces content on hover */}
                                {config.label !== 'Search' && (
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setTagOverrideRemoved(true);
                                        }}
                                        className="absolute inset-0 flex items-center justify-center opacity-0 scale-75 group-hover/tag:opacity-100 group-hover/tag:scale-100 transition-all duration-200 text-indigo-700"
                                        title="Switch to Search"
                                    >
                                        <X className="w-4 h-4" /> 
                                    </button>
                                )}
                            </div>
                            
                            <span className="tracking-wide">{config.label}</span>
                        </div>
                    )}

                    {/* OLD UX: Double Pills */}
                    {!isLoading && !uxEnabled && detectedIntent && (
                         <div className="px-3 py-1 bg-orange-50 border border-orange-200 rounded-lg text-sm text-orange-800 flex items-center shadow-sm animate-fadeIn">
                             <span className="font-medium">{detectedIntent}</span>
                        </div>
                    )}

                    {/* OLD UX: Destination Badge */}
                    {!isLoading && !uxEnabled && config && config.destination && (
                        <>
                            <ArrowRight className="w-4 h-4 text-gray-400" />
                            <div className={`px-3 py-1 rounded-lg text-sm flex items-center shadow-sm animate-fadeIn ${
                                config.destination === 'SEARCH' 
                                    ? 'bg-blue-50 border border-blue-200 text-blue-800' 
                                    : 'bg-indigo-50 border border-indigo-200 text-indigo-800'
                            }`}>
                                <span className="font-bold tracking-wide">{config.destination}</span>
                            </div>
                        </>
                    )}
                    
                    {errorMessage && <span className="text-xs text-red-500">{errorMessage}</span>}
                </div>
            </div>
        </div>
    );
};
