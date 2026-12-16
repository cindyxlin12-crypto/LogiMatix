# LogiMatix

A math learning journal for recording mistakes, reviewing them, and practicing similar problems.

> **Status: demonstration prototype.** LogiMatix is not ready for production or unsupervised use. It does not yet have complete user-safety and operational protocols. Use sample, non-identifying data for demonstrations, not real student records or sensitive personal information. AI-generated questions and solutions can be incorrect and should be checked.

## What it does

- Record a problem, your attempt, the correct solution, and a reflection.
- Categorize and review mistakes by topic and mistake type.
- View summaries of learning patterns and activity.
- Generate similar practice questions with the optional AI feature.

## Run locally

Requirements: Python 3.10 or newer and a modern web browser. No Python packages need to be installed.

```sh
git clone https://github.com/cindyxlin12-crypto/LogiMatix.git
cd LogiMatix
python3 server.py
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). Keep the terminal open while using the app; press Control-C to stop the server.

The journal works locally without an OpenAI key. To enable AI-generated practice, follow [AI_SETUP.md](AI_SETUP.md). The AI feature needs an OpenAI API key and an internet connection. Math rendering also loads MathJax from a CDN.

## Data and AI requests

Study records and preferences are saved in the current browser's local storage. They are not synced to an account or between devices.

When generating AI practice, the app sends the selected review problem and related study context to OpenAI. [AI_SETUP.md](AI_SETUP.md) lists the fields sent. Do not include identifying or sensitive information in demo entries.

## Project files

- `index.html`, `style.css`, `script.js`, and `logo-mark.svg`: browser interface and behavior.
- `server.py`: local web server and API proxy for AI practice.
- `AI_SETUP.md`: optional AI setup, request details, and troubleshooting.
