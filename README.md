# EvidenceDesk

[Live demo](https://evidencedesk-riya.vercel.app)

A clinical operations handbook with cited retrieval and optional local generation. All policies are fictional. Never enter patient or confidential information.

![EvidenceDesk desktop view](1210.png)

## Demo walkthrough

Ask how long to keep export files. Inspect source 4 and compare its BM25 score with source 3. Select No evidence and resubmit. Add a temporary note saying “Travel allowance is 50 credits” and repeat the question. Clear the note and repeat to demonstrate request isolation.

React posts a question plus optional notes to FastAPI. The server tokenizes and normalizes selected aliases, ranks the top three passages using BM25, and quotes the best match by default. No matching terms produces an explicit no-match. Lexical overlap can produce false positives. Scores are relative, not confidence levels.

## Optional local RAG

With Ollama running locally, run `ollama pull qwen2.5:3b` then start the local server below with `LOCAL_RAG=1` in its environment. The server sends the question and retrieved passages to the loopback Ollama endpoint. Answers without recognized numeric citation IDs or with unknown IDs fall back to the top passage. This check cannot verify factual accuracy or block all prompt injection. Verify every generated claim. Model tests mock Ollama. The default hosted build uses extractive retrieval because Vercel cannot reach your laptop's loopback service.

## Run locally

Use Python 3.12 and Node 22 or 24. From the project root on macOS or Linux run

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
npm run build
python -m unittest -v
python -m uvicorn local:app --port 8000
```

Open http://127.0.0.1:8000 or inspect POST /api/analyze at /docs. The bundled frontend is included so you can skip npm commands unless editing app.jsx. [Mobile screenshot](390.png)

## Vercel

Import this directory as its own repository with the Other framework preset. Run npm run build before committing changes to public/app.js and api/analyze.py exposes the FastAPI function. Leave local model options unset. Verify the initial response, an edited input and mobile layout on the deployed URL before sharing. No API keys required.
