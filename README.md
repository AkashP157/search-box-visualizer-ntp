# Edge UC Copilot Prototype

A React-based Chrome/Edge Extension prototype demonstrating meaningful **Intent Routing** for a Unified Client (UC) experience. This application serves as a proof-of-concept for an intelligent interface that understands user intent and automatically routes queries to the most appropriate destination—either a traditional **Web Search** or an AI **Copilot**.

## 🚀 Key Features

### 🧠 Smart Intent Classification
Powered by **Azure OpenAI (GPT-4o mini)**, the application analyzes user input in real-time to categorize it into one of **14 distinct intents**, ranging from "Go directly to a website" to "Create something new".

### 🔀 Multi-Signal Intelligent Routing
The routing engine uses three distinct signals to determine the optimal destination:
1.  **Semantic Intent**: Analyzes the query text itself via LLM.
2.  **Active Context**: Uses the *Active Tab* (Title & URL) from the browser side-panel/extension API to understand what the user is currently looking at.
3.  **User Preferences (History Signal)**: Analyzes the user's last **30 days of browsing history** to calculate a usage ratio between "Search Engines" and "AI Tools". This behavioral signal helps resolve ambiguous intents based on user habits.

### ✨ User-Facing UX Tag System
A toggleable experience that replaces debug information with a clean, consumer-friendly UI.
*   **Predictive Tag**: As the user types, a smart pill appears (e.g., "Copilot - Create", "Search").
*   **Opt-Out Capability**: Users can hover over the tag and click 'X' to override the AI routing and force a traditional search.

### 🎙️ Voice Interface
Features a robust **Voice Input** system using the Web Speech API.
*   **Continuous Listening**: Speak naturally to the assistant.
*   **Demo Mode**: Built-in simulation for environments where Speech API is restricted.

---

## 🛠️ Technology Stack

*   **Platform**: Chromium Extension (Manifest V3) / Web App
*   **Frontend**: React (Vite), TypeScript
*   **Styling**: Tailwind CSS, Lucide React (Icons)
*   **AI Service**: Azure OpenAI Service (GPT-4o)
*   **Browser APIs**: `chrome.history`, `chrome.tabs`, `chrome.topSites`

---

## ⚙️ Configuration & Settings

The prototype includes a comprehensive Settings Dashboard:

1.  **LLM Configuration**: Override API Keys and Endpoints for Azure OpenAI.
2.  **Routing Signals**: Toggle "Contextual Routing" and "Browsing History Preferences" on/off to test different routing behaviors.
3.  **Experience Settings**: Toggle **"User-Facing UX Tag"** to switch between the debug view (raw intent labels) and the consumer view (clean tags).
4.  **Intent Mapping**: View the real-time mapping rules used by the system.

---

## 📂 Project Structure

```
src/
├── components/
│   ├── SearchBox.tsx       # Core Logic: Input, Context/History Signals, Routing, & UX Tag
│   ├── SettingsModal.tsx   # Config dashboard for Toggles, API Keys, and Mapping visualization
│   └── Sidebar.tsx         # Navigation sidebar
├── config/
│   └── intentMapping.ts    # Logic configuration handling Intent -> Destination rules
├── services/
│   └── intentService.ts    # Azure OpenAI integration & Prompt Engineering
public/
    └── manifest.json       # Extension manifest for browser permissions
```

## 🚀 Getting Started

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Run Development Server**:
    ```bash
    npm run dev
    ```

3.  **Load as Extension (Optional)**:
    *   Build the project: `npm run build`
    *   Open Edge/Chrome -> `Extensions` -> `Manage Extensions`
    *   Enable `Developer Mode`
    *   Click `Load Unpacked` and select the `dist` folder.

---

## 🧩 Intent Routing Logic

The application currently routes intents based on detailed policies, mapped to user-facing labels like "Copilot - Create", "Copilot - Smart", or "Search".

| Intent | Policy Destination | User Tag |
| :--- | :--- | :--- |
| Go directly to a known website or URL | **SEARCH** | Search |
| Agent to act on user's behalf | **COPILOT** | Copilot - Actions |
| Find about nearby or specific places | **SEARCH** | Search |
| Check what's happening right now | **SEARCH** | Search |
| Complete a purchase or booking | **SEARCH** | Copilot - Smart |
| Understand how things work or get explanations | **COPILOT** | Copilot - Smart |
| Create something new | **COPILOT** | Copilot - Create |

---

## ⚠️ Notes
*   **Demo Mode**: If your network blocks the required Speech APIs, click the microphone, and the app will simulate a typed query to demonstrate the flow.
*   **Enter Key**: Pressing Enter on a classified query will open a new tab to either `bing.com` or `copilot.microsoft.com` depending on the routing result.
