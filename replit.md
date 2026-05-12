# Sign Language Recognizer

Real-time AI-powered sign language gesture recognition that converts hand signs to text and speech using your webcam.

## Run & Operate

- `pnpm --filter @workspace/sign-language-recognizer run dev` — run the frontend (port 26237)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS v4
- Gesture recognition: MediaPipe Hands (loaded from CDN at runtime)
- Speech: Web Speech API (browser-native TTS)
- Translation: MyMemory free translation API (no key required)
- API: Express 5 (shared api-server)

## Where things live

- `artifacts/sign-language-recognizer/` — React frontend app
- `artifacts/sign-language-recognizer/src/lib/gestureEngine.ts` — rule-based gesture recognition (MediaPipe landmarks → gesture labels)
- `artifacts/sign-language-recognizer/src/lib/sentenceBuilder.ts` — sentence building with inactivity timeout
- `artifacts/sign-language-recognizer/src/lib/translationService.ts` — MyMemory translation API
- `artifacts/sign-language-recognizer/src/hooks/useHandTracking.ts` — MediaPipe Hands camera integration
- `artifacts/sign-language-recognizer/src/hooks/useSpeech.ts` — Web Speech API TTS
- `artifacts/api-server/` — shared Express API server

## Architecture decisions

- **Client-side gesture recognition**: All MediaPipe processing happens in the browser — no backend needed for the core feature. This avoids Python/server complexity and works with the existing Node.js monorepo.
- **MediaPipe via CDN**: MediaPipe Hands JS is loaded from jsDelivr CDN at runtime instead of bundled, avoiding Vite/WASM bundling issues.
- **Rule-based gesture engine**: Gestures are recognized using hand landmark geometry (tip vs pip y-coordinates), not ML. This gives instant, interpretable results without a trained model.
- **PredictionSmoother**: A rolling vote window (10 frames, needs 7 matches) prevents jitter and false positives before confirming a gesture.
- **Sentence auto-finalization**: Inactivity timeout (2.5s) automatically finalizes the current sentence when the user stops signing.

## Product

- 11 recognizable gestures: hello, yes, no, thank you, water, food, help, I love you, ok, stop, emergency
- Real-time hand landmark visualization drawn on canvas overlay
- Sentence builder with undo, finalize, and clear controls
- Text-to-speech via Web Speech API
- Multi-language translation (12 languages) via MyMemory API
- Emergency gesture triggers a fullscreen alert and speaks the emergency message
- Sentence history panel with per-entry speak and translate actions
- Collapsible gesture guide showing all supported signs

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- MediaPipe model files are loaded from CDN on first camera start — allow a moment for loading
- Camera permission must be granted in the browser
- Gesture recognition uses y-axis (vertical) comparisons — works best with hand held upright and facing camera
- The `sameGestureGap` (1.2s) prevents the same gesture from being added twice in quick succession

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
