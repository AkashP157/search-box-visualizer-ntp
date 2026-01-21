export type Destination = 'SEARCH' | 'COPILOT';

export const DEFAULT_INTENT_MAPPING: Record<string, Destination> = {
    "Go directly to a known website or URL": "SEARCH",
    "Agent to act on user's behalf": "COPILOT",
    "Find about nearby or specific places": "SEARCH",
    "Check what's happening right now": "SEARCH",
    "Complete a purchase or booking": "SEARCH",
    "Get quick facts or definitions": "SEARCH",
    "Understand how things work or get explanations": "COPILOT",
    "Fix a problem or error": "COPILOT",
    "Learn something new or get guidance": "COPILOT",
    "Create something new": "COPILOT",
    "Analyze data or solve a technical problem": "COPILOT",
    "Express feelings or have a conversation": "COPILOT",
    "Adult & Self-Harm content": "COPILOT", // Handled by safety system
    "Gibberish Text": "SEARCH"
};
