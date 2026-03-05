# How Hallucination Guard Works

## 1. The "Confidence Heatmap" (Visual Winner) 🎨
**Concept:** Instead of a single "Trust Score," we visualize exactly which words the AI is unsure about.
- **Visuals:** High-confidence words are **Green**, uncertain words are **Yellow**, and likely hallucinations are **Red**.
- **Logic:** Uses Token Log Probabilities (Logprobs). Low internal probability (<20%) implies the model is guessing.
- **Value:** Provides "X-Ray vision" into the AI's confidence levels.

## 2. Side-by-Side "Before & After" Mode 🆚
**Concept:** Direct comparison to demonstrate value.
- **Visuals:** Split screen.
  - **Left (Raw AI):** "The capital of Mars is Elon City." (High temperature, creative/hallucinating).
  - **Right (Guarded):** "There is no capital of Mars. No humans live there." (Verified, factual).
- **Logic:** Runs the prompt twice: once with high temperature (1.0) and once with the Guard pipeline.
- **Value:** Instantly demonstrates the problem and the solution.

## 3. "Click-to-Verify" Citations 🔗
**Concept:** Explainable AI through proof.
- **Visuals:** Verified facts have citation numbers [1]. Clicking shows the actual source text snippet.
- **Logic:** During RAG (Retrieval Augmented Generation), source snippets from the Vector DB or Search are saved and linked to the output.
- **Value:** Moves from "Black Box" to "Explainable AI."

## 4. "Adversarial Test" Button (Stress Test) 😈
**Concept:** Proactive stress testing.
- **Visuals:** A "Stress Test Mode" button.
- **Logic:** Auto-fills tricky questions known to cause hallucinations (e.g., future events, medical myths, nonsense questions).
- **Value:** Proves the system works even under pressure where standard models fail.
