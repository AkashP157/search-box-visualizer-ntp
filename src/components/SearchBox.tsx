import React, { useState, useEffect } from 'react';
import { Mic, Plus, Loader2, ArrowRight } from 'lucide-react';
import { classifyIntent } from '../services/intentService';
import { DEFAULT_INTENT_MAPPING } from '../config/intentMapping';

interface SearchBoxProps {
    onIntentDetected?: (intent: string | null) => void;
}

export const SearchBox: React.FC<SearchBoxProps> = ({ onIntentDetected }) => {
    const [inputValue, setInputValue] = useState("");
    const [detectedIntent, setDetectedIntent] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    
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
    }, [inputValue]);

    const fetchIntent = async (query: string) => {
        setIsLoading(true);
        try {
            const result = await classifyIntent(query);
            console.log("Classified Intent Result:", result);
            if (result && result.intent) {
                 // Handle both string and array responses
                const mainIntent = Array.isArray(result.intent) 
                    ? result.intent[0] 
                    : result.intent;
                
                setDetectedIntent(mainIntent);
                if (onIntentDetected) onIntentDetected(mainIntent);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const destination = detectedIntent ? DEFAULT_INTENT_MAPPING[detectedIntent] : null;

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && inputValue.trim()) {
            if (destination === 'SEARCH') {
                window.open(`https://www.bing.com/search?q=${encodeURIComponent(inputValue)}`, '_blank');
            } else if (destination === 'COPILOT') {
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

                    {/* Detected Intent Badge */}
                    {!isLoading && detectedIntent && (
                         <div className="px-3 py-1 bg-orange-50 border border-orange-200 rounded-lg text-sm text-orange-800 flex items-center shadow-sm animate-fadeIn">
                             <span className="font-medium">{detectedIntent}</span>
                        </div>
                    )}

                    {/* Destination Badge */}
                    {!isLoading && destination && (
                        <>
                            <ArrowRight className="w-4 h-4 text-gray-400" />
                            <div className={`px-3 py-1 rounded-lg text-sm flex items-center shadow-sm animate-fadeIn ${
                                destination === 'SEARCH' 
                                    ? 'bg-blue-50 border border-blue-200 text-blue-800' 
                                    : 'bg-indigo-50 border border-indigo-200 text-indigo-800'
                            }`}>
                                <span className="font-bold tracking-wide">{destination}</span>
                            </div>
                        </>
                    )}
                    
                    {errorMessage && <span className="text-xs text-red-500">{errorMessage}</span>}
                </div>
            </div>
        </div>
    );
};
