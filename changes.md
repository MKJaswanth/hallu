# Hallucination Guard - Project Change Log

This document tracks the evolution of the Hallucination Guard project from its initial setup to its current state.

## 🏗️ Phase 1: Foundation & Core UI
- **Initialized Project:** Created a Next.js App Router project with TypeScript and Tailwind CSS.
- **Scientific Dashboard Layout:** Implemented the 3-pane architecture:
  - `ConfigSidebar`: Intelligence settings and detection strategy.
  - `MainWorkspace`: Prompt input and verification report display.
  - `AnalyticsPanel`: Data visualization using Recharts.
- **Theming:** Developed a "Scientific/Enterprise" theme using a custom palette (Indigo/Emerald/Slate) and glassmorphism effects.

## 🧠 Phase 2: Detection Logic & API Integration
- **Provider Support:** Integrated Google Gemini (primary), OpenAI, OpenRouter, and local Ollama APIs.
- **Core Detection Strategies:**
  - **Black-Box:** Implemented self-consistency sampling.
  - **White-Box:** Developed token-level probability analysis (Heatmap).
  - **LLM-Judge:** Added a secondary critique layer.
  - **Ensemble:** Created a weighted consensus engine.
- **Local Model Support:** Integrated `transformers.js` to run MobileBERT locally for zero-shot classification without API calls.

## 📚 Phase 3: RAG & Context Engine
- **Knowledge Base Panel:** Created a dedicated UI for document management.
- **Vector Store:** Implemented a local JSON-based vector store in `rag-service.ts`.
- **File Ingestion:** Added support for parsing and embedding:
  - **PDFs:** Using `pdf-parse`.
  - **Word Docs:** Using `mammoth`.
  - **Text/Markdown:** Standard parsing.
- **Embedding Integration:** Support for local embeddings (Ollama `nomic-embed-text`) and OpenAI embeddings.

## 🛠️ Phase 4: Feature Enhancements & Bug Fixes
- **Confidence Heatmap:** Visualized uncertainty with color-coded token highlights.
- **Side-by-Side Mode:** Added comparison between raw and guarded AI outputs.
- **Click-to-Verify Citations:** Linked RAG sources directly to the verification report.
- **Adversarial Test Button:** Integrated a stress-test trigger for tricky prompts.
- **History & Audit Log:** Developed a modal-based history tracker with local storage persistence.
- **System Prompt Support:** Added a UI and backend support for custom instructions.

## 🔧 Phase 5: Optimization & Stability
- **UI Modernization:** Refactored CSS architecture to use theme variables and consistent component classes (`input-field`, `btn-primary`, `card-product`).
- **Scroll Fixes:** Resolved a major layout bug where the main dashboard was not scrollable.
- **Build Stabilization:** Fixed critical issues with `pdf-parse` module resolution in Turbopack/ESM environments.
- **Hydration Fixes:** Addressed SSR mismatches caused by browser extensions (e.g., `fdprocessedid`).
- **Type Safety:** Cleaned up TypeScript errors and added robust error handling for API failures.

## 🎓 Phase 6: Academic & IEEE Enhancements (Latest)
- **Quantitative Metrics:** Implemented real-time calculation of Precision, Recall, and F1-Score for hallucination detection.
- **Performance Benchmarking:** Added Latency tracking and Throughput (tokens/sec) analytics to the dashboard.
- **IEEE Evaluation Suite:** Integrated an "Academic Evaluation" section in the Analytics panel to align with formal AI assessment standards.
- **PDF Report Generation:** Developed a professional-grade PDF export feature using `jspdf` and `jspdf-autotable` to generate formal Academic Analysis Reports.
- **Extended Data Export:** Enhanced JSON reports to include academic metrics for comparative research.

## 🚀 Ongoing & Future Changes
- **Mobile Responsiveness:** Continual refinement of touch interactions and mobile drawers.
- **Performance:** Optimizing RAG retrieval speeds for large document sets.
- **Exporting:** Enhancing the "Download Report" feature with more granular data.
- **Documentation:** Keeping `demo.md` and `README.md` updated as new research-backed features are added.
