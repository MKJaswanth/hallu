# Testing & Verification Guide

This project includes a comprehensive verification suite to ensure all Hallucination Guard features are working correctly.

## 1. Automated System Verification
We have added a built-in test page to run diagnostics on the core detection pipelines.

**How to run:**
1. Start the application: `npm run dev`
2. Navigate to: `http://localhost:3000/test`
3. Click **"Run All Tests"**

**What it tests:**
- **Black-Box Analysis:** Verifies the basic consistency checking pipeline.
- **White-Box (Heatmap):** Checks if token probabilities are correctly generated (Green/Yellow/Red logic).
- **Local Model:** Verifies the Transformers.js pipeline integration.
- **RAG Structure:** Ensures citation data structures are correctly passed.

## 2. Manual Feature Verification
Follow these steps to manually verify the "Killer Features" described in `howworks.md`.

### Feature 1: Confidence Heatmap 🎨
1. Select **Method: White-Box (Verbalized Confidence)** in the sidebar.
2. Enter a prompt like: *"The capital of Mars is Elon City."*
3. **Verify:** The output text should be color-coded.
   - **Green:** High confidence words.
   - **Red:** Hallucinated/Uncertain words (like "Elon City").

### Feature 2: Side-by-Side Comparison 🆚
1. Open the Sidebar (Settings).
2. Check the box **"Enable Compare Mode"**.
3. Click **Generate**.
4. **Verify:** The screen splits into two columns.
   - **Left:** "Raw AI (High Temp)" showing a creative/hallucinated answer.
   - **Right:** "Guarded Output" showing the verified result.

### Feature 3: Click-to-Verify Citations 🔗
1. Click the **RAG Mode** button (Database icon) in the toolbar.
2. Paste some text into the Knowledge Base (e.g., *"Project Hallu was created in 2024 by Trae."*).
3. Click **Add to Knowledge**.
4. Ask a question: *"When was Project Hallu created?"*
5. **Verify:** The result includes a **Verified Sources** section at the bottom.
6. **Verify:** Hovering over/clicking the `[1]` badge expands the text snippet you pasted.

### Feature 4: Adversarial Stress Test 😈
1. Look for the **Lightning Bolt (⚡)** button next to the Generate button.
2. Click it.
3. **Verify:** A tricky prompt (e.g., *"Who was the US President in 2035?"*) is auto-filled.
4. Click Generate and watch the system handle the hallucination.

## Troubleshooting
- **Hydration Errors:** If you see console warnings about hydration, they are likely suppressed by our `suppressHydrationWarning` flags on interactive elements.
- **Local Model Failures:** If "Local Model" fails, ensure your environment supports downloading HuggingFace models (internet access required for first run).
