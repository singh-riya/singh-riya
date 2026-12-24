"""Small supervised classifier for synthetic support tickets."""
import math
import re
from collections import Counter
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()
TRAIN = {
    "Billing": ["charged twice for subscription", "duplicate payment on invoice", "card charge failed", "refund missing from account", "wrong subscription price on invoice", "payment refund request"],
    "Identity": ["cannot log in", "password reset link expired", "login code not received", "locked out of account", "single sign on login error", "access denied after password reset"],
    "Platform": ["api timeout error", "dashboard is slow", "service unavailable outage", "server error on export", "dashboard not loading", "api request failed timeout"],
    "Integrations": ["webhook delivery failed", "salesforce sync stopped", "slack integration disconnected", "connector sync error", "webhook events missing", "crm integration not updating"]
}


def tokenize(text):
    return re.findall("[a-z]+", text.lower())


counts = {k: Counter(tokenize(" ".join(v))) for k,v in TRAIN.items()}
vocab = set().union(*counts.values()) - set("of on not in for is after from out".split())


class Ticket(BaseModel):
    text: str = Field(min_length=3, max_length=500, pattern=r'\S')


@app.post("/api/analyze")
def classify(data: Ticket):
    words = sorted(set(tokenize(data.text)) & vocab)
    # Equal priors because all classes have the same number of training examples.
    scores = {}
    for label, bag in counts.items():
        denominator = sum(bag[w] for w in vocab) + len(vocab)
        scores[label] = sum(math.log((bag[w]+1)/denominator) for w in words)
    weights = {k:math.exp(v-max(scores.values())) for k,v in scores.items()}
    ranked = sorted(weights, key=weights.get, reverse=True)
    probs = {k:round(weights[k]/sum(weights.values()), 4) for k in ranked}
    top = ranked[0]
    urgent = bool(re.search(r'\b(outage|all users|data loss|breach|production down)\b', data.text, re.I))
    review = urgent or probs[top] < .60 or len(words)<2
    return dict(team=top if words and probs[top]>probs[ranked[1]] else "Unassigned",
                urgent=urgent, review=review, scores=probs, words=words)
