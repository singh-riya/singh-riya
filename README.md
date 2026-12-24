# SignalDesk

[Live demo](https://signaldesk-riya.vercel.app)

An explainable support routing sandbox built with React, FastAPI and a four-class multinomial Naive Bayes classifier.

![SignalDesk desktop view](1210.png)

## Demo walkthrough

Start with the outage example. Even a high model score requires review when urgency keywords match. Try Ambiguous, analyse, select Identity manually and confirm. Export the decisions as JSON to compare model predictions with human overrides.

At startup the API counts terms in 24 fictional training tickets, six per team. For inference it sums log probabilities for unique known words with add-one smoothing and equal class priors. Normalized scores are uncalibrated. Ties stay unassigned. A top score below 60%, fewer than two matched words or a matched urgency rule triggers a review flag. Every assignment requires confirmation. No external ticketing system is connected. Refresh clears the session log.

Synthetic examples exercise the workflow. Production use would need a larger labeled dataset, held-out evaluation, per-team recall checks, authenticated storage and monitoring. Use fictional inputs only.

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
