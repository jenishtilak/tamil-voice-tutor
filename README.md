# Tamil Voice Tutor (குரல் ஆசிரியர்)

A voice-first tutor for Tamil Nadu school students, Classes 1–10, in Tamil-medium or English-medium classrooms. A child picks a lesson, hears the question, holds a microphone to answer, and gets spoken Tamil feedback. At the end the app speaks a short summary a parent can also receive on WhatsApp.

This is a Round 2 submission for the Scaler × Wispr Flow hackathon **India Runs on Voice**, theme **Inclusive education**.

## Run it

```bash
docker compose up --build
```

Then open [http://localhost:3000](http://localhost:3000).

No `.env` file and no API key are required. The home screen (pick a class, subject, and lesson) is the page on port 3000, and it shows **AI key not set – using offline grading**.

`docker compose up` is enough after the image has been built once. Stop it with `docker compose down`.

## Optional model key

Leave `OPENAI_API_KEY` unset and every answer is graded in the browser. To let a model second-guess the transcript:

```bash
cp .env.example .env
# set OPENAI_API_KEY, or LLM_API_KEY for an OpenAI-compatible endpoint
docker compose up --build
```

The key stays on the server. The note changes to “AI grading is on”. If the model is unreachable, that answer falls back to offline grading. Placeholder values such as `your-key` are treated as unset. The default model is `gpt-4o-mini` (a fraction of a cent per answer, only when a real key is set).

## What a child can do

1. **Pick a lesson.** Big cards for class, subject, and lesson, plus a தமிழ் / English toggle. Classes without lessons yet say “Soon”.
2. **Tutor session.** The question is shown in large type and spoken aloud. The child holds the round mic and answers in Tamil, English, or a mix. The app matches key points, including misspellings and Tamil/English synonyms, then speaks feedback in Tamil and awards 0–3 stars. A missing point opens a hint. Try again, or type if the mic is blocked.
3. **Recap.** Score, stars, and the points to revise. **Send to parent** speaks a Tamil summary of about 20 seconds and opens a `wa.me` link with the same summary.
4. **Voice Quiz Game – 2 min.** Rapid questions, a streak counter, and a daily high score in `localStorage`.

There is no login and no database. Lessons are JSON. Progress stays on the device.

Class 9 Social Science has 3 lessons × 5 questions. Class 3 EVS, Class 6 Science, and Class 8 Social Science are included too.

## Browser support

Use **Chrome** (desktop or a cheap Android phone). `speechSynthesis` prefers a `ta-IN` voice and still shows the words if that voice is missing. Hold-to-talk uses `SpeechRecognition` in `ta-IN` or `en-IN`. Chrome sends that audio to Google’s speech service, so the mic needs a network. Silence, noise, a timeout, or a denied mic gets a Tamil prompt and the keyboard.

Edge also exposes these APIs. Safari’s recognition is limited; use **Type instead**.

## Layout

```
index.html, css/, js/, data/content.json, fonts/
        |
        | optional POST /api/grade
        v
server.js  (Node, no npm packages; Docker image node:20-alpine)
```

`node --test test/grade.test.js` checks the published answers and that an empty key stays offline.

GitHub Pages, when enabled on `main`, serves the same static app at [https://jenishtilak.github.io/tamil-voice-tutor/](https://jenishtilak.github.io/tamil-voice-tutor/). That host has no key, so grading stays offline. The mic still needs Chrome.
