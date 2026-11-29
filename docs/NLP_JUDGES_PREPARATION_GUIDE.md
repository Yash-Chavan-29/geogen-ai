# GeoGen AI — NLP Architecture & Judges Preparation Guide

> **Prepared for Evaluators, Hackathon Judges, and Technical Reviewers**  
> Comprehensive documentation of Natural Language Processing (NLP) models, pipelines, algorithms, file locations, and sample viva/interview questions.

---

## 1. Executive Summary of NLP in GeoGen AI

In traditional travel apps, user intent is limited to rigid drop-downs. In standard LLM chatbots (e.g. vanilla ChatGPT), the model hallucinates non-existent places, creates impossible routes, and quotes fake prices.

**GeoGen AI bridges this gap using a 4-Tier Hybrid NLP Architecture:**
1. **Natural Language Understanding (NLU) & Intent/NER Extraction**: Translates raw conversational travel prompts into strict Pydantic typed constraints (origin, destination, days, budget scope, travel mode, interests).
2. **Aspect-Based Sentiment Analysis (ABSA)**: Evaluates real visitor reviews using an augmented polarity lexicon with negation detection and Laplace smoothing.
3. **Grounded Generative Synthesis**: Synthesizes chronological daily itineraries, explaining *why* each stop was selected with spatial proximity reasoning.
4. **Conversational Spatial Concierge**: Provides multi-turn conversational assistance powered by **Google Gemini 3.5 Flash Lite** with offline spatial heuristics fallback.

---

## 2. NLP File Directory & Exact Code Locations

| NLP Pipeline Component | File Path | Key Classes & Functions |
|---|---|---|
| **Intent Extraction & Gazetteer NER** | `backend/app/services/nlp/intent_extractor.py` | `IntentExtractor.extract_intent()`, `INDIAN_DESTINATION_MAP`, `_deterministic_intent_extract()` |
| **Review Sentiment & Aspect Mining (ABSA)** | `backend/app/services/nlp/sentiment.py` | `LexiconSentimentAnalyzer`, `ReviewAnalysisPipeline`, `analyze_reviews()`, `POSITIVE_WORDS`, `NEGATIVE_WORDS` |
| **Grounded Itinerary Generator** | `backend/app/services/gemini/itinerary_generator.py` | `ItineraryGenerator.generate_itinerary()`, JSON Schema prompt enforcement |
| **Conversational AI Concierge** | `backend/app/services/assistant/chat_assistant.py` | `AssistantService.answer_query()`, `_answer_with_gemini()`, `_offline_fallback_answer()` |
| **Client-Side Autonomous NLP Engine** | `frontend/src/services/clientGenerator.ts` | `chatWithAssistantClient()`, `getPlaceReviewsClient()`, `resolvePlacesForDestination()` |
| **Client PDF Dossier Generator** | `frontend/src/services/pdfGenerator.ts` | `generateClientPdfDossier()`, vector layout calculation |
| **Sentiment & Review Dashboard UI** | `frontend/src/pages/PlaceAnalyserPage.tsx` | Sentiment distribution bar, pros/cons badge rendering, filterable snippets |
| **REST API Route Handlers** | `backend/app/api/endpoints.py` | `/api/intent/extract`, `/api/places/{place_id}/reviews`, `/api/assistant/chat` |

---

## 3. Deep Dive: Technical NLP Algorithms

### A. Intent Classification & Entity Extraction (NER)
* **File**: `backend/app/services/nlp/intent_extractor.py`
* **Algorithm**: Two-stage Hybrid Extractor (Deterministic Regex + Gazetteer ➔ LLM fallback)
* **How it works**:
  1. **Tokenization & Canonicalization**: Cleans text, converts to lowercase, handles punctuation.
  2. **Nationwide Gazetteer Matching**: Scans tokens against `INDIAN_DESTINATION_MAP` covering 80+ major Indian cities, hill stations, and heritage centers (e.g. mapping "kashi", "banaras" ➔ "Varanasi, Uttar Pradesh, India").
  3. **Duration & Group Size Regex**:
     - Duration: `(\d+)\s*(?:-|to)?\s*(\d+)?\s*(?:day|days|d\b)`
     - Travellers: `(\d+)\s*(?:person|people|traveller|adult|pax)`
     - Solo / Couple heuristic: Maps "solo", "myself" ➔ 1 person; "couple", "wife", "husband", "friend and i" ➔ 2 persons.
  4. **Budget Extraction & Scope Detection**:
     - Detects currency symbols (`₹`, `rs`, `inr`) and numbers (`₹6,000`, `4k`, `10000`).
     - Scope Classification: Distinguishes between **Total Trip Budget** and **Per-Person Budget** using syntactic cues (`per head`, `per person`, `each` vs `total`, `all inclusive`).
  5. **Interest & Vibe Classification**: Matches keywords to 6 canonical categories: `heritage`, `food`, `nature`, `relaxed`, `shopping`, `adventure`.

---

### B. Aspect-Based Sentiment Analysis (ABSA) Pipeline
* **File**: `backend/app/services/nlp/sentiment.py`
* **Algorithm**: Lexicon-augmented rule-based classifier with bi-directional Negation Window & Laplace Confidence Smoothing.
* **How it works**:
  1. **Tokenization**: Regex word-boundary tokenizer `\b[a-z]+\b`.
  2. **Negation Detection**: Uses a look-behind window of 2 tokens (`NEGATORS = {"not", "no", "never", "without", "hardly", "barely"}`). If a negator is detected:
     - Positive words (e.g., *"not magnificent"*) are penalized and shifted to negative count.
     - Negative words (e.g., *"not crowded"*) are flipped to mild positive count.
  3. **Laplace Confidence Smoothing**:
     $$\text{Confidence Score} = \frac{\text{pos\_count} + 1}{\text{pos\_count} + \text{neg\_count} + 2}$$
     - Score $> 0.60$ $\rightarrow$ **Positive**
     - Score $< 0.40$ $\rightarrow$ **Negative**
     - $0.40 \le \text{Score} \le 0.60$ $\rightarrow$ **Neutral**
  4. **Aspect Theme Mining**: Scans reviews for specific semantic clusters:
     - Architecture/Grandeur: `["architecture", "grand", "durbar", "stained glass"]`
     - Culinary/Taste: `["dosa", "butter", "chutney", "coffee", "authentic"]`
     - Crowds/Delays: `["queue", "waiting", "crowded", "line", "footwear"]`
     - Parking/Logistics: `["parking", "vehicle", "traffic"]`
  5. **Pros & Cons Synthesis**: Aggregates extracted themes into bullet points with an executive 3-sentence summary.

---

### C. Grounded Spatial Itinerary Synthesis
* **File**: `backend/app/services/gemini/itinerary_generator.py`
* **Algorithm**: Constrained Zero-Shot Generation with Geographic Grounding.
* **Key Innovation**: Rather than allowing the LLM to invent coordinates or places, GeoGen AI injects verified place candidates retrieved from spatial APIs into the prompt. The LLM's role is strictly confined to:
  - Sequencing stops based on geographical proximity.
  - Generating human-readable rationale (`ai_reason`) matching user interests.
  - Estimating realistic dwell times (e.g., 90 mins for Mysore Palace, 30 mins for Devaraja Market).

---

### D. Multi-Turn Conversational Spatial Concierge
* **File**: `backend/app/services/assistant/chat_assistant.py` & `frontend/src/services/clientGenerator.ts`
* **Model**: **Google Gemini 3.5 Flash Lite** (latency: ~1.3s, low footprint, high reasoning capability).
* **Prompt Architecture**:
  - Context Injection: Injects `source_location`, `destination`, `planned_stops`, and `budget`.
  - Spatial Grounding: Instructs the model to provide specific highway numbers (e.g., NH 48, NH 748), transit corridors (BRTS Chigari), and turn-by-turn guidance via Google Maps.
  - Fallback Heuristics: Zero-downtime offline engine providing verified distance/time and city-specific guidance if offline.

---

## 4. Top 10 Questions Judges Will Ask & Model Answers

### Q1: "How do you extract user intent from ambiguous natural language queries?"
> **Answer**:  
> *"We use a two-tiered hybrid approach. First, our deterministic NLU engine (`intent_extractor.py`) uses regex tokenization and an 80+ city Indian gazetteer to parse entities with zero latency. For complex queries with implicit context (e.g., 'somewhere peaceful near the Western Ghats for 3 days'), we fallback to Gemini structured JSON extraction. This guarantees type-safe Pydantic outputs and prevents parser crashes."*

---

### Q2: "Why did you build your own sentiment analyzer instead of using an off-the-shelf model like BERT or VADER?"
> **Answer**:  
> *"While transformer models like RoBERTa offer high accuracy, they require GPU acceleration, significant memory footprint, and add 200–500ms of latency per batch. We implemented an augmented Lexicon Sentiment Analyzer with a 2-token negation window and Laplace smoothing in `sentiment.py`. This provides sub-millisecond execution, runs entirely client-side or on lightweight CPUs, and avoids cold-start issues, while still capturing domain-specific nuances like 'not crowded' or 'cloud-soft dosas'."*

---

### Q3: "How does GeoGen AI prevent LLM hallucinations in trip generation?"
> **Answer**:  
> *"We apply strict Spatial Grounding. The generative model is never asked to 'invent' places or coordinates. Instead, our spatial engine retrieves verified physical places and road network polylines from Mapbox and Google Places first. We then pass these real entities as fixed candidate pools to Gemini. The model only acts as an intelligent sequencer and storyteller, guaranteeing 100% of the destinations, coordinates, and routes exist in the real world."*

---

### Q4: "What is Aspect-Based Sentiment Analysis (ABSA) and how is it used in your project?"
> **Answer**:  
> *"Standard sentiment analysis gives a single score (e.g., 'Positive'), which lacks actionable insight. In `sentiment.py`, our ABSA pipeline breaks down reviews into specific operational aspects: Architecture, Culinary Quality, Crowd Density, and Parking. This tells the user exactly what is great (e.g., 'cloud-soft dosas') and what caveats to expect (e.g., '30-minute footwear queue on Sundays')."*

---

### Q5: "How do you handle budget scope ambiguity (e.g., ₹5,000 total vs. ₹5,000 per person)?"
> **Answer**:  
> *"This is a major flaw in most travel tools. In `intent_extractor.py`, our regex examines lexical modifiers surrounding currency figures. Terms like 'each', 'per head', and 'per person' set `scope = 'per_person'`, while 'total', 'all inclusive', or 'for both of us' set `scope = 'total'`. If unspecified, our budget engine defaults to total and clearly notes the per-person calculation in the UI."*

---

### Q6: "How does your chat assistant maintain spatial context during conversation?"
> **Answer**:  
> *"In `chat_assistant.py` and `clientGenerator.ts`, every user message is injected with an ephemeral State Context containing the user's active GPS origin, destination, planned stops, and transport mode. When a user asks 'how do I reach there?', the assistant knows 'there' refers to the next stop or departure leg, calculating real highway distances (e.g. NH 48) instead of asking the user to repeat themselves."*

---

### Q7: "Can your system run offline or when third-party APIs are down?"
> **Answer**:  
> *"Yes. We engineered GeoGen AI with an autonomous offline architecture. In `clientGenerator.ts`, if Gemini or FastAPI are unreachable, our client-side spatial engine takes over: it uses regional place databases, geodesic road winding approximations, and local rule-based intent parsing. The app continues to generate full routes, interactive maps, and PDF dossiers without throwing errors."*

---

### Q8: "How does your PDF generation work, and how does it relate to NLP?"
> **Answer**:  
> *"In `pdfGenerator.ts` (client) and `report_builder.py` (backend), we synthesize the unstructured NLP outputs—executive summaries, AI match rationales, and aspect themes—into an accredited ReportLab / jsPDF vector document with precise typography, day badges, route tables, and budget breakdowns."*

---

### Q9: "What NLP techniques did you use for multi-lingual and Indian context handling?"
> **Answer**:  
> *"India has diverse place aliases and cultural terms. Our gazetteer in `intent_extractor.py` handles colloquial names (e.g., 'Kashi' ➔ 'Varanasi', 'Bombay' ➔ 'Mumbai', 'Hubli' ➔ 'Hubballi'). Furthermore, our ABSA lexicon understands regional culinary terms like 'benne dosa', 'pedha', 'chaat', and 'dal baati', preventing them from being classified as unknown words."*

---

### Q10: "What are your future NLP improvements for GeoGen AI?"
> **Answer**:  
> *"We plan to integrate fine-tuned small language models (like Gemma 2B or SmolLM) using WebGPU/ONNX directly in the browser for 100% private, on-device entity recognition and sentiment analysis with zero cloud dependency."*
