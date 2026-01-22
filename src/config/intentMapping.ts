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

export interface UXMappingEntry {
    policy_label: 'search' | 'copilot';
    user_facing_label: string;
}

export const UX_INTENT_MAPPING: Record<string, UXMappingEntry> = {
    "Go directly to a known website or URL": { policy_label: 'search', user_facing_label: 'Search' },
    "Find about nearby or specific places": { policy_label: 'search', user_facing_label: 'Search' },
    "Check what's happening right now": { policy_label: 'search', user_facing_label: 'Search' },
    "Complete a purchase or booking": { policy_label: 'search', user_facing_label: 'Copilot - Smart' },
    "Get quick facts or definitions": { policy_label: 'search', user_facing_label: 'Copilot - Smart' },
    "Understand how things work or get explanations": { policy_label: 'copilot', user_facing_label: 'Copilot - Smart' },
    "Fix a problem or error": { policy_label: 'search', user_facing_label: 'Copilot - Smart' },
    "Learn something new or get guidance": { policy_label: 'copilot', user_facing_label: 'Copilot - Study & Learn' },
    "Create something new": { policy_label: 'copilot', user_facing_label: 'Copilot - Create' },
    "Analyze data or solve a technical problem": { policy_label: 'copilot', user_facing_label: 'Copilot - Think Deeper' },
    "Express feelings or have a conversation": { policy_label: 'copilot', user_facing_label: 'Copilot - Smart' },
    "Adult & Self-Harm content": { policy_label: 'search', user_facing_label: 'Search' },
    "Gibberish Text": { policy_label: 'search', user_facing_label: 'Search' },
    "Agent to act on user's behalf": { policy_label: 'copilot', user_facing_label: 'Copilot - Actions' }
};
