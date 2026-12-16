# AI practice setup

The app now sends relevant study context to a local server at
`POST /api/practice-questions`. The server calls the OpenAI Responses API and
returns a fixed structure containing a prompt, hint, and worked solution for
each generated question.

## 1. Set up the OpenAI API account

1. Sign in to the [OpenAI Platform](https://platform.openai.com/).
2. Create or select a project for LogiMatix.
3. Add API billing and set a small project spend limit or alert.
4. Create a project API key. Copy it once and keep it private.

Do not paste the key into chat, `index.html`, or `script.js`.

## 2. Add the key locally

Create a file named `.env` in the project directory and add:

```text
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-6-luna
PORT=8000
```

Replace `your_api_key_here` with your project API key before generating questions.

`.env` is excluded by `.gitignore`, so it will not be committed.

## 3. Start the app

No package installation is required. Run:

```sh
python3 server.py
```

Then open [http://127.0.0.1:8000](http://127.0.0.1:8000), go to Review, select
a card and generation options, and choose **Generate practice set**.

Press Control-C in the terminal to stop the server.

## What is sent

Each generation request includes:

- the problem on the open review card;
- the recorded attempt, correct solution, reflection, topic, and mistake type;
- aggregate counts by topic and mistake type;
- up to five related mistakes; and
- the selected topic, difficulty, and question count.

The API key stays on the server. The browser never receives it.

## Common setup errors

- **“OPENAI_API_KEY has not been added”**: create `.env` and add the key.
- **“OpenAI rejected the API key”**: create a new project key and update `.env`.
- **“Rate-limited or out of credits”**: check the project's API billing and limits.
- **The page says to start the local server**: open the `http://127.0.0.1:8000`
  address instead of double-clicking `index.html`.
