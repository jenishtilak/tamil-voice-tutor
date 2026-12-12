# Tamil Voice Tutor (குரல் ஆசிரியர்)

A voice-first tutor for Tamil Nadu school students, Classes 1–10, in Tamil-medium or English-medium classrooms. A child picks a lesson, hears the question, holds a microphone to answer, and gets spoken Tamil feedback. At the end the app speaks a short summary a parent can also receive on WhatsApp.

This is a Round 2 submission for the Scaler × Wispr Flow hackathon **India Runs on Voice**, theme **Inclusive education**.

## Run it

```bash
docker compose up --build
```

Then open [http://localhost:3000](http://localhost:3000). Best used with earphones with a mic.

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
2. **Tutor session.** The question is shown in large type and spoken aloud. The child holds the round mic and answers in Tamil, English, or a mix. The app matches key points, including misspellings and Tamil/English synonyms, then speaks feedback in Tamil and awards 0–3 stars. Spoken viva: a wrong or partial answer gets one gentle guiding question built from the lesson's own hint, then a second try. If the second try still misses, the tutor kindly says the answer and moves to the next question (it never waits or loops). You can also type or tap a choice if the mic is blocked.
3. **Recap and parent report.** Score, stars, and three cards: what was covered, what the child explained well, and what to practise. A short Tamil summary for the parent is spoken automatically. **Share on WhatsApp** is a plain `wa.me/?text=` link with the same summary: WhatsApp opens and the parent presses send; the app itself sends nothing. Classes 1–10 are shown by default; a class whose content fails the built-in check stays hidden.
4. **Voice Quiz Game – 2 min.** Rapid questions, a streak counter, and a daily high score in `localStorage`.

There is no login and no database. Lessons are JSON. Progress stays on the device.

Class 9 Social Science has 3 lessons × 5 questions. Class 3 EVS, Class 6 Science, and Class 8 Social Science are included too.

## Browser support

Use **Chrome** on a phone or a computer. The question is spoken with `speechSynthesis`, preferring a `ta-IN` voice. If that voice is missing, the English line is spoken and the words stay on screen.

On Android Chrome the ear starts as Chrome’s own speech recognition. If that returns one `nomatch`, an empty result after speech, or a network or service error, the device switches to on-device Whisper and remembers that choice. The microphone opens only after the tutor has finished speaking, and it is closed again before every spoken line. A **Use Whisper** control on the home screen turns the same ear on by hand. The build id is printed at the bottom of the screen.

On-device **Whisper** (`Xenova/whisper-base`, about 80 MB, cached in the browser) is the ear only where Web Speech is missing (iPhone Safari, Firefox) or after Web Speech reports an error. Audio stays on the device. There is no Whisper key and no cost. Add `?whisper=1` to force Whisper on a desktop for a demo. The “Powered by Whisper (on-device)” line appears only while Whisper is the ear. Otherwise the screen says it is listening with Chrome. `?debug=1` shows both transcripts when both exist. An empty Whisper result falls back to the Chrome transcript, or listens again. It does not move on.

## Layout

```
index.html, css/, js/, data/content.json, fonts/
        |
        | optional POST /api/grade
        v
server.js  (Node, no npm packages; Docker image node:20-alpine)
```

`npm test` checks the published answers, the empty-answer guard, and which speech engine is used. An empty key stays offline.

GitHub Pages, when enabled on `main`, serves the same static app at [https://jenishtilak.github.io/tamil-voice-tutor/](https://jenishtilak.github.io/tamil-voice-tutor/). That host has no key, so grading stays offline. The mic still needs Chrome.

## Design credit

The dark charcoal look (build q) is inspired by the [Marvie iOS UI Kit (dark theme)](https://www.figma.com/community/file/827876058453173134/marvie-ios-ui-kit-dark-theme) by Toma Li for blacklead, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Only the style is adapted; no kit assets, mascots or characters are used. See `LICENSES/marvie-cc-by-4.0.txt`.

The "My progress" screen (build r) is inspired by the [Learn-Up V2 e-learning mobile app UI kit](https://www.figma.com/community/file/1553387914458677624/e-learning-free-language-learning-mobile-app-ui-kit). Only the layout ideas are adapted; every chart, icon and illustration is drawn by this project, and no kit assets are copied.

Build r makes a light, projector-first theme the default (warm off-white base, white cards, deep subject accents). Add `?dark=1` to the URL to use the Marvie charcoal theme.

## Wake phrase (build t)

The tutor is called **Avvai**. The name comes from Avvaiyar, the Tamil poet who wrote the Aathichudi. Hands-free listening is on by default (`?wake=0` turns it off). Say "Hey Teacher" (or just "Teacher" at the start, "Hi/OK Teacher", "Hey Avvai", or in Tamil "ஹே டீச்சர்", "வணக்கம் அவ்வை"), then a command such as "open Civics". The old "Hey Guru" still works as a silent alias (Chrome often hears it as "Hey group", which also works). "Teacher" in the middle of an answer never wakes it.

## Talk to Avvai (build u)

Avvai can chat on the device, with no API key and no server of ours. **Level 0** is a keyword and intent matcher in Tamil script, Tanglish and English with replies we wrote (greetings, "who are you", bored or tired, "I don't understand", a fact, a quiz, open a subject, my progress, thanks, bye). It answers at once and is the fallback if anything else fails. **Level 1** is the quantized all-MiniLM-L6-v2 sentence-embedding model (about 23 MB) run in the browser with transformers.js. It loads quietly in the background once the app is ready and idle, and finds the lesson passage that best answers a question. Its passage vectors are precomputed in `data/avvai-embeddings.json` (`node scripts/build-avvai-embeddings.mjs`). Below the similarity threshold Avvai says she is not sure and offers to open the lesson. MiniLM is English-only, so a Tamil-script question that is not a Level 0 intent is matched by Tamil keywords only. `?brain=0` keeps Level 1 off. Licences are in `LICENSES/`.

## Instant answer checking (build v)

A correct spoken answer is accepted from an **interim** speech result as soon as it matches, using the same grading rules as the final result (`js/grade.js`, `js/exercise.js`). The tick and the short chime fire first, in the same moment, and the spoken praise starts after. The guards live in `js/instant.js`:

- a **wrong** answer is never judged on an interim result. It is judged on the final result (about 1.2 s after it, so a student who keeps talking is not cut off) or by the existing 4 s silence timeout;
- an answer variant is matched as whole words (`no` is not found in `north`), and a short answer that only matches fuzzily waits for the final result;
- yes / no / true / false answers and negated phrases ("no, not Chennai") wait for the final result;
- only the **correct** option of a choice question can be taken early.

The variants of every answer (Tamil script, English, the accept and say lists) are normalised once per lesson, so matching is a lookup. The Whisper path has no interim results and is unchanged. Shooter and spelling already act on every interim word.
