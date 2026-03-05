# Hallucination Guard (Next.js Edition)

A high-fidelity, scientific dashboard for detecting, analyzing, and visualizing AI hallucinations in real-time. This application provides a comprehensive interface for evaluating Large Language Model (LLM) outputs using multiple advanced scoring methodologies.

![Status](https://img.shields.io/badge/Status-Active_Development-emerald)
![Tech](https://img.shields.io/badge/Tech-Next.js_14_•_Tailwind_•_Recharts-black)

## 🚀 Key Features

*   **Scientific 3-Pane Layout:** Optimized for high-density information display without clutter (Config Sidebar, Main Workspace, Analytics Panel).
*   **Multi-Modal Detection Strategies:**
    *   **Black-Box Consistency:** Evaluates semantic stability across multiple samples.
    *   **White-Box Token Probabilities:** Analyzes raw token logprobs to detect low-confidence output (potential hallucinations).
    *   **LLM-as-a-Judge:** Uses a secondary "Judge" model to critique the generated content.
    *   **Ensemble Consensus:** A weighted aggregation of all methods for maximum reliability.
*   **Real-Time Visualization:**
    *   **Radial Trust Meter:** Instant visual feedback on response reliability (0-100%).
    *   **Token-Level Highlighting:** Visualizes uncertainty by flagging specific low-probability tokens in the text.
    *   **Detailed Metrics:** Breakdown of scores into Consistency, Factuality, and Logic components.
*   **Responsive Design:** Fully adaptive layout with off-canvas drawers for mobile devices.
*   **Modern Aesthetic:** Clean, high-contrast "Scientific" theme (White/Black/Emerald/Neutral).

---

## 📂 Component Architecture

The application is structured around three primary interactive components orchestrated by a central page controller.

### 1. Configuration Sidebar (`ConfigSidebar.tsx`)
*   **Purpose:** Controls the simulation parameters and detection strategy.
*   **Key Functionality:**
    *   **State Management:** Uses `react-hook-form` to manage global configuration state.
    *   **Method Selection:** Custom radio group to switch between detection modes (Black-box, White-box, etc.).
    *   **Parameter Tuning:** Controls for Temperature (randomness) and Model Architecture (Flash vs. Pro).
    *   **Responsiveness:** Functions as a fixed sidebar on desktop and a slide-out drawer on mobile.

### 2. Main Workspace (`MainWorkspace.tsx`)
*   **Purpose:** The central command center for user interaction and result display.
*   **Key Functionality:**
    *   **Prompt Input:** Large, distraction-free text area for entering analysis prompts.
    *   **Visual Output:**
        *   **Standard Text:** Displays clean output for non-probabilistic methods.
        *   **Heatmap Rendering:** For `White-Box` and `Ensemble` modes, it parses token data and highlights words with low probabilities ( < 60%) in red to indicate potential hallucinations.
    *   **Mobile Navigation:** Contains the header and toggle controls for accessing the sidebar and analytics on smaller screens.

### 3. Analytics Panel (`AnalyticsPanel.tsx`)
*   **Purpose:** Visualizes the mathematical results of the analysis.
*   **Key Functionality:**
    *   **Trust Score:** A `RadialBarChart` (Recharts) showing the overall reliability score.
    *   **Component Analysis:** A `BarChart` breaking down the score into specific metrics (Consistency, Factual, Logic).
    *   **Dynamic Status Card:** Automatically updates content (Text, Color, Icon) based on the score thresholds (e.g., "High Hallucination Risk" for scores < 50).
    *   **Responsiveness:** Functions as a fixed right-side panel on desktop and a slide-out drawer on mobile.

### 4. Guard Service (`guard-service.ts`)
*   **Purpose:** The logic layer handling the simulation of AI analysis.
*   **Key Functionality:**
    *   **Real API Integration:** Uses Google Generative AI (Gemini) for live analysis, with a secure server-side implementation.
    *   **Mock Fallback:** Automatically switches to a safe demo mode if no API key is provided or if the API fails.
    *   **Method Routers:**
        *   `runBlackBoxAnalysis`: Simulates semantic consistency checks.
        *   `runWhiteBoxAnalysis`: Generates mock token probabilities for heatmap visualization.
        *   `runEnsembleAnalysis`: Calculates a weighted average: `(BlackBox * 0.5) + (WhiteBox * 0.3) + (Judge * 0.2)`.

---

## 🛠️ Tech Stack

*   **Framework:** [Next.js 14](https://nextjs.org/) (App Router)
*   **Styling:** [Tailwind CSS](https://tailwindcss.com/)
*   **Charts:** [Recharts](https://recharts.org/)
*   **Forms:** [React Hook Form](https://react-hook-form.com/)
*   **Icons:** [Lucide React](https://lucide.dev/)
*   **Language:** TypeScript

---

## 🏁 Getting Started

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Run Development Server:**
    ```bash
    npm run dev
    ```

3.  **Open Browser:**
    Navigate to [http://localhost:3000](http://localhost:3000)

---

## 📸 Usage Guide

1.  **Configure:** Use the left sidebar to select your **Detection Strategy** (e.g., "White-Box Token Prob").
2.  **Prompt:** Enter a query in the central workspace (e.g., "Explain Quantum Entanglement").
3.  **Analyze:** Click "Generate". The system will simulate processing.
4.  **Review:**
    *   Check the **Trust Score** in the right panel.
    *   Look for **Red Highlights** in the text (if using White-box mode) to spot potential errors.
    *   Adjust **Temperature** or **Method** to see how metrics change.
