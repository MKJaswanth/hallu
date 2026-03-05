# Hallucination Guard - System Documentation & Literature Review

## 1. Project Overview
**Hallucination Guard** is a state-of-the-art AI trust engine designed to detect, analyze, and mitigate hallucinations in Large Language Model (LLM) outputs. As LLMs become integrated into critical workflows, the risk of "hallucinations"—plausible-sounding but factually incorrect or nonsensical statements—presents a significant challenge. This project provides a scientific dashboard for real-time verification using multiple advanced methodologies.

## 2. Existing Systems & Literature Review
The field of LLM hallucination detection is rapidly evolving. Key research areas and existing approaches include:

### A. Self-Consistency and Multi-Sample Evaluation
*   **Literature Reference:** *Self-Consistency Improves Chain of Thought Reasoning in Language Models* (Wang et al., 2022).
*   **Mechanism:** Running the same prompt multiple times and checking if the model provides consistent answers. Semantic divergence across samples is a strong indicator of hallucination.
*   **Implementation in this Project:** **Black-Box Consistency Mode**. We generate multiple samples and use a judge model to evaluate semantic stability.

### B. Token-Level Uncertainty (White-Box Analysis)
*   **Literature Reference:** *Predicting Hallucinations in Neural Machine Translation* (Martindale et al., 2020) and research on Log-Probabilities.
*   **Mechanism:** Analyzing the internal confidence of the model at the token level. High entropy (low probability) for specific tokens often correlates with factual errors.
*   **Implementation in this Project:** **Confidence Heatmap**. We visualize token probabilities using color-coded highlights (Green/Yellow/Red).

### C. Retrieval-Augmented Generation (RAG) & Fact-Checking
*   **Literature Reference:** *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks* (Lewis et al., 2020).
*   **Mechanism:** Anchoring AI responses in a "ground truth" knowledge base. By retrieving relevant documents before or during generation, the model's output can be verified against external facts.
*   **Implementation in this Project:** **Context Engine (RAG)**. We use vector embeddings (Ollama/OpenAI) and cosine similarity to retrieve and verify facts from user-uploaded documents (PDF, DOCX, TXT).

### D. LLM-as-a-Judge
*   **Literature Reference:** *Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena* (Zheng et al., 2023).
*   **Mechanism:** Using a more capable model (the "Judge") to evaluate the output of a smaller or faster "Candidate" model.
*   **Implementation in this Project:** **LLM-Judge Mode**. A secondary verification layer that critiques logic and factuality.

### E. Quantitative Evaluation (IEEE Standards)
*   **Literature Reference:** *Metrics for Evaluating Conversational AI* (Deriu et al., 2021) and IEEE Standard for Ethical Considerations in AI (P7000 series).
*   **Mechanism:** Applying formal statistical metrics (Precision, Recall, F1) to the detection of hallucinations, alongside performance benchmarks like Latency and Throughput.
*   **Implementation in this Project:** **Academic Evaluation Suite**. Real-time calculation of precision/recall consensus and system performance analytics.

### F. Fine-Tuned Local Judges
*   **Literature Reference:** *DistilBERT, a distilled version of BERT: smaller, faster, cheaper and lighter* (Sanh et al., 2019).
*   **Mechanism:** Training a lightweight classifier on labeled datasets (Consistent vs. Inconsistent) to provide low-latency, privacy-preserving local verification.
*   **Implementation in this Project:** **Local BERT Judge**. Based on a MobileBERT/DistilBERT architecture, fine-tuned for sequence classification (Label 0: Factual, Label 1: Hallucinated).

### G. Benchmarking and Datasets
*   **HaluEval (2023):** A large-scale benchmark containing 35k generated and human-annotated hallucinated samples. This project's detection logic aligns with the findings in HaluEval regarding the efficacy of multi-stage verification.
*   **SelfCheckGPT (2023):** A zero-resource hallucination detection method that uses stochastic decoding to measure consistency. Our **Black-Box Consistency** method is a direct implementation of this research concept.
*   **FactTool (2023):** A framework for multi-task and multi-domain hallucination detection. This project's **Ensemble** approach mirrors FactTool's multi-signal integration strategy.

## 3. System Architecture

### A. Frontend (Next.js & React)
*   **Dashboard:** A 3-pane scientific layout (Config | Workspace | Analytics).
*   **State Management:** `react-hook-form` for configuration and React hooks for real-time UI updates.
*   **Visualization:** Recharts for radial trust meters and factor breakdowns; custom CSS for the confidence heatmap.

### B. Backend (Next.js App Router)
*   **API Routes:** 
    *   `/api/detect`: Orchestrates the hallucination detection logic.
    *   `/api/knowledge`: Handles RAG operations (ingestion/retrieval).
    *   `/api/models`: Fetches available models from providers like Ollama.
*   **Services:**
    *   `guard-service.ts`: Core logic for multi-modal analysis.
    *   `rag-service.ts`: Vector store management and embedding generation.
    *   `document-loader.ts`: Parsing logic for multiple file formats.

### C. External Integrations
*   **Providers:** Google Gemini, OpenAI, OpenRouter, and Ollama (Local).
*   **Local Processing:** Transformers.js for zero-shot classification (Local BERT Judge).

## 4. Key Methodologies in HalluGuard

| Method | Description | Primary Metric |
| :--- | :--- | :--- |
| **Black-Box** | Semantic consistency across N samples | Consistency % |
| **White-Box** | Token-level log-probability analysis | Probability % |
| **LLM-Judge** | Multi-step reasoning by a secondary model | Logical Score |
| **Ensemble** | Weighted average of all available signals | Aggregate Trust |
| **RAG** | Verification against uploaded documents | Factuality Score |

## 5. Future Directions
*   **Real-time Web Search:** Integrating Search APIs for live fact-checking.
*   **Custom Embedding Models:** Support for domain-specific vectorization.
*   **Browser Extension:** Porting the verification logic to a floating UI for use across any website.
*   **Batch Processing Mode:** Evaluating large datasets of prompts simultaneously to generate bulk reliability reports.
*   **PDF Report Generation:** Automated academic report generation for audit and compliance (Implemented in Phase 6).
