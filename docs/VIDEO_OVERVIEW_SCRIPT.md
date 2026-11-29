# GeoGen AI — Video Overview & Demonstration Script

> **Duration**: 2 to 3 Minutes  
> **Target Audience**: Hackathon Judges, Evaluators, and Prospective Users  
> **Key Message**: *From conversational prompt to live road geometry, sentiment insights, and executive PDF dossiers — with zero hallucinations.*

---

## Storyboard & Timeline

| Scene | Time | Screen / Action | Voiceover Script |
|---|---|---|---|
| **Scene 1: Introduction** | 0:00 - 0:25 | Open [https://yash-chavan-29.github.io/geogen-ai/](https://yash-chavan-29.github.io/geogen-ai/) on Home Page. Highlight editorial dark mode typography and the Direct Source-to-Destination card. | *"Welcome to GeoGen AI — an intelligent, real-time spatial travel and route intelligence platform designed specifically for nationwide travel across India. Unlike generic chatbots that hallucinate fake places and impossible routes, GeoGen AI turns natural language travel prompts into grounded road geometry, interactive Mapbox polylines, and actionable trip dossiers."* |
| **Scene 2: GPS Origin & Intent** | 0:25 - 0:50 | Show the green `📍 GPS Active` badge auto-detecting your location (e.g. `Narayanpura, Dharwad`). Select or type destination `Mysuru`. Click `Generate Route & Journey`. | *"Notice our dual-tier NLU engine. It automatically captures my real-time GPS location here in Dharwad, allows me to type any Indian destination — like Mysuru — and parses duration, travellers, budget, and travel interests. When I click Generate, the platform calculates real departure routes and connects curated cultural landmarks."* |
| **Scene 3: Map & Planner + Google Maps 1-Click** | 0:50 - 1:30 | Switch to `Map & Planner`. Show Mapbox rendering real polylines. Click the green `Start Route in Google Maps` button. Show the day timeline cards. Toggle Full Map view. | *"Here in the Map & Planner, Mapbox GL renders authentic road network polylines. You can see the full departure leg from Dharwad to Mysuru — 512 kilometers, 8 hours 45 minutes via NH 48. With our 1-Click Google Maps handoff, clicking this button immediately launches turn-by-turn navigation in the Google Maps app on your phone. Every day plan features chronological stops with arrival times, visit durations, and honest budget estimates."* |
| **Scene 4: NLP Review & Place Analyser** | 1:30 - 2:00 | Click `Review Analyser`. Select `Chamundeshwari Temple` or `Mysore Palace`. Show the Sentiment Ratio bar (88% positive) and aspect themes. | *"Next, let's explore our Aspect-Based Sentiment Analysis pipeline. We don't just give an arbitrary rating. GeoGen AI analyzes authentic visitor reviews, classifying them into positive, neutral, and negative ratios with bi-directional negation handling. It mines specific aspects — like architectural grandeur, footwear queues, and local food highlights — so travelers know exactly what to expect."* |
| **Scene 5: AI Concierge & PDF Dossier** | 2:00 - 2:35 | Click the floating `AI Travel Concierge` button. Type `What are the top must-see places?` or `hubli route`. Show the fast, grounded response from Gemini 3.5 Flash Lite. Then click `PDF Dossier` and click `Download Official PDF`. | *"Meet our Spatial Travel Concierge, powered by Google Gemini 3.5 Flash Lite. It answers any question with spatial context. When I ask about the Hubli route, it gives me the exact NH 48 highway details and the BRTS Chigari corridor. Finally, under PDF Dossier, with one click, our client vector engine exports a publication-ready, multi-page PDF document complete with route tables, day itineraries, and budget breakdowns."* |
| **Scene 6: Conclusion** | 2:35 - 2:50 | Return to the home screen or show GitHub repository. | *"GeoGen AI is completely open-source, deployed live on GitHub Pages, and engineered with an autonomous client fallback for zero downtime. Experience it today at the link below. Thank you!"* |

---

## Key Talking Points Checklist for Q&A

- [x] **Zero Hallucination Guarantee**: Places and polylines are grounded in Mapbox and Google spatial coordinates; never invented by the LLM.
- [x] **Nationwide Coverage**: Covers 80+ cities across North, South, East, and West India with dynamic Mapbox geocoding for any small town.
- [x] **Multi-Platform Navigation**: Seamless 1-click handoff to Google Maps for in-car or mobile turn-by-turn guidance.
- [x] **Resilient Architecture**: Dual-engine design (FastAPI + Gemini backend with in-browser client engine fallback on GitHub Pages).
- [x] **Native Vector PDF Export**: Generates true binary `%PDF-` documents client-side using `jsPDF` without server dependencies.
