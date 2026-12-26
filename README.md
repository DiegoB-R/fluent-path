# Fluent Path

A mobile English coach that prepares Spanish speakers for the **iTEP Academic-Plus** exam, built around the skills that lower a score the most: grammar accuracy, writing and speaking.

> 🇲🇽 App móvil para estudiar inglés rumbo al B2 del iTEP: lecciones cortas en español, práctica con repaso espaciado y calificación de Writing y Speaking con IA o con un corrector gratuito.

<p align="center">
  <img src="docs/home.png" width="230" alt="Today screen">
  <img src="docs/drill.png" width="230" alt="Grammar drill">
  <img src="docs/progress.png" width="230" alt="Progress screen">
</p>

## Features

- **Study plan.** Set your exam date and get a week-by-week plan with a countdown: new grammar and short tasks first, full-length tasks next, then weekly mock exams. Each day takes 15 to 45 minutes, plus a study streak.
- **Grammar with spaced repetition.** 13 topics covering what the iTEP tests, each with a mini lesson in Spanish and two question types from the real exam: sentence completion and error identification. Wrong answers come back after 1, 3, 7 and 14 days until they stick; the daily mix targets the weakest topics.
- **Writing and Speaking feedback.** Timed tasks with the official iTEP lengths. Answers are graded on the iTEP 0 to 6 scale with corrections, tips and an improved version. Speaking uses the phone keyboard's dictation.
- **Reading and Listening.** Every exam part: short and long conversations with two voices, lectures, and 250 and 450-word passages. Wrong answers explain the strategy for that kind of question. An offline bank works without the backend.
- **Study guide.** The home screen ranks the three things worth studying next, based on your own results.
- **Keys to raise your score.** Strategies for each section, plus a check of every written or spoken answer (length, clear opinion, reasons, examples, connectors, variety, closing). It tracks which keys and question types you miss most and puts them first.
- **Free grading with the Claude chat.** Copy your answer with grading instructions, paste it into claude.ai and bring the result back. No API key or backend needed.
- **My mistakes.** Corrections from your own writing and speaking become exercises: fix the exact part you got wrong, with spaced repetition.
- **Key phrases and dictation.** Type the connectors and structures an essay needs, and write down what you hear with word-by-word feedback.
- **Mock exam.** All five Academic-Plus sections with the parts, question counts and time limits of the 2019 iTEP guide, including the audio-only prompt of Speaking Part 2. It ends with advice for your weakest sections and saves after each section, so you can continue later.
- **Backup.** Export your progress to a file and import it on another device.
- **Progress.** Accuracy per grammar topic, writing and speaking levels against the B2 line, and a 14-day activity grid. Levels and results are stored only on the device, so each user sees only their own.

## Architecture

```
fluent-path/
├── mobile/    Expo (React Native) + Expo Router + TypeScript
│   ├── app/            screens (tabs, lesson, drill, practice)
│   └── src/
│       ├── data/       grammar bank, lessons, prompts, offline passages
│       ├── lib/        spaced repetition, progress store, API client
│       └── components/ UI kit, open-response screen, grade card
└── backend/   Node.js + Express
    └── src/
        ├── app.js              routes, validation, rate limit
        └── providers/
            ├── claude.js       grading and generation with Claude (Haiku, structured outputs)
            └── rubric.js       free grader: LanguageTool + scoring rubric
```

The grading engine is swappable. With an `ANTHROPIC_API_KEY` the backend uses Claude; without one, or if the AI call fails, it falls back to the free rubric, which combines [LanguageTool](https://dev.languagetool.org/public-http-api) grammar checks with length, connectors, lexical diversity and sentence complexity. The app never depends on the backend: lessons, drills and progress work offline, and without a server the phone runs the free rubric itself.

| Endpoint | Description |
| --- | --- |
| `GET /api/health` | Status and active engine (`claude` or `rubric`) |
| `POST /api/grade` | `{ kind: 'writing' \| 'speaking', part: 1 \| 2, prompt, text }` → level, CEFR, corrections, tips |
| `POST /api/generate/grammar` | `{ topics, count }` → new validated questions (AI only) |
| `POST /api/generate/passage` | `{ mode: 'read' \| 'listen', part: 1 \| 2 \| 3 }` → passage with questions (AI only) |

## Getting started

Requirements: Node.js 20+ and the Expo Go app on your phone.

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env      # optional: add ANTHROPIC_API_KEY
npm run dev               # http://localhost:4000

# 2. Mobile (in another terminal)
cd mobile
npm install
cp .env.example .env      # set your computer's LAN IP, e.g. http://192.168.1.50:4000
npx expo start            # scan the QR code with Expo Go
```

Phone and computer must be on the same Wi-Fi network. `localhost` does not work from the phone.

### Install it on Android

`cd mobile && npx eas-cli build -p android --profile preview` builds an APK in the cloud with a free Expo account. It works without the backend.

## Tests

```bash
cd backend && npm test        # rubric scoring, LanguageTool mapping, AI output validation
cd mobile && npm test         # streak, spaced repetition, daily plan, mock exam, backups
cd mobile && npm run typecheck
```

## Notes

Levels are practice estimates, not official iTEP scores. Questions are original and follow the published iTEP format; they are not real exam items. iTEP is a trademark of iTEP International, which is not affiliated with this project.

## Roadmap

- Sync progress across devices with PostgreSQL and accounts
- Native speech recognition and pronunciation feedback (development build)

## License

MIT © Diego Blanco Rodriguez
