# Edge UC Copilot Prototype

A React-based prototype demonstrating meaningful **Intent Routing** for a Unified Client (UC) experience. This application serves as a proof-of-concept for an intelligent interface that understands user intent and automatically routes queries to the most appropriate destination—either a traditional **Web Search** or an AI **Copilot**.

![Prototype Screenshot](https://via.placeholder.com/800x450?text=Edge+UC+Copilot+Preview)

## 🚀 Key Features

### 🧠 Smart Intent Classification
Powered by **Azure OpenAI (GPT-4o mini)**, the application analyzes user input in real-time to categorize it into one of **14 distinct intents**, ranging from "Go directly to a website" to "Create something new".

### 🔀 Intelligent Routing
Based on the classified intent, the system intelligently routes the user to the optimal tool:
*   **SEARCH (Bing)**: For factual queries, navigational requests, shopping, and real-time updates.
*   **COPILOT (AI)**: For creative tasks, complex problem solving, explanations, and summarization.

### 🎙️ Voice Interface
Features a robust **Voice Input** system using the Web Speech API.
*   **Continuous Listening**: Speak naturally to the assistant.
*   **Visual Feedback**: Pulse animations indicate active listening.
*   **Demo Mode Fallback**: If network restrictions block the Speech API, a built-in "Demo Mode" simulates voice input for demonstration purposes.

### 🎨 Modern UI/UX
*   Built with **React**, **TypeScript**, and **Tailwind CSS v4**.
*   Glassmorphism design elements and responsive layout.
*   **Settings Modal**: Inspect the routing logic and intent mappings directly in the UI.

---

## 🛠️ Technology Stack

*   **Frontend**: React (Vite), TypeScript
*   **Styling**: Tailwind CSS, Lucide React (Icons)
*   **AI Service**: Azure OpenAI Service (GPT-4o)
*   **Speech**: Web Speech API (`webkitSpeechRecognition`)

---

## 📂 Project Structure

```
src/
├── components/
│   ├── SearchBox.tsx       # Core component: Input, Voice, Intent Logic, & Routing Pill
│   ├── SettingsModal.tsx   # Displays the Intent-to-Destination mapping table
│   └── Sidebar.tsx         # Navigation sidebar
├── config/
│   └── intentMapping.ts    # Logic configuration handling Intent -> Destination rules
├── services/
│   └── intentService.ts    # Azure OpenAI API integration service
├── App.tsx                 # Main layout and application entry
└── index.css               # Global styles and Tailwind imports
```

---

## 🚦 Getting Started

### Prerequisites
*   Node.js (v18+)
*   Azure OpenAI Resource Key & Endpoint

### Installation

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    cd edge-uc
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Set up Environment Variables:
    Create a `.env` file in the root directory:
    ```env
    VITE_AZURE_OPENAI_API_KEY=your_key_here
    VITE_AZURE_OPENAI_ENDPOINT=your_endpoint_url
    ```

4.  Run the development server:
    ```bash
    npm run dev
    ```

---

## 🧩 Intent Routing Logic

The application currently routes the following intents:

| Intent | Destination |
| :--- | :--- |
| Go directly to a known website or URL | **SEARCH** |
| Agent to act on user's behalf | **COPILOT** |
| Find about nearby or specific places | **SEARCH** |
| Check what's happening right now | **SEARCH** |
| Complete a purchase or booking | **SEARCH** |
| Get quick facts or definitions | **SEARCH** |
| Understand how things work or get explanations | **COPILOT** |
| Fix a problem or error | **COPILOT** |
| Learn something new or get guidance | **COPILOT** |
| Create something new | **COPILOT** |
| Analyze data or solve a technical problem | **COPILOT** |
| Express feelings or have a conversation | **COPILOT** |

---

## ⚠️ Notes
*   **Demo Mode**: If your network blocks the required Speech APIs, click the microphone, and the app will simulate a typed query ("Help me plan a 5k run...") to demonstrate the flow.
*   **Enter Key**: Pressing Enter on a classified query will open a new tab to either `bing.com` or `copilot.microsoft.com` depending on the routing result.
