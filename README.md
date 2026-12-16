# Window

Recreated from the public source repository [ghada1234/window](https://github.com/ghada1234/window).

## Run locally

```bash
npm install
npm run dev
```

Run the Express API separately with `npm run server`, or run both Vite and the API with `npm run dev:full`.

## Configuration

Copy `.env.example` to `.env` and provide your own credentials. The original example environment file contained a populated Gemini API key, so this clone deliberately uses a blank placeholder. Never commit real secrets.

The original Firebase client configuration is retained in `src/utils/firebase.js`. Confirm Firebase Authentication, Firestore rules, messaging configuration, and allowed domains before production use.

## Source fidelity

React components, application logic, styles, localization resources, API/server code, build configuration, and Markdown feature guides are copied from the original repository. Some binary media files could not be transferred through the available GitHub text-file interface; see `CLONE_MEDIA_NOTES.md`.
