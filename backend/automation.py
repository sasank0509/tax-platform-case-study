"""
Small but genuinely-running automation logic — the JD asks for experience
"automating accounting processes" (expense classification, forecasting-style
prioritization). These two functions are real, deterministic Python, not
fabricated output, even though the case study explicitly says fabricated
AI output is fine elsewhere.
"""
from datetime import date

# --- Expense auto-categorization (rule-based; a lightweight stand-in for the
# kind of classifier the JD's "expense classification" bullet describes) ---
CATEGORY_KEYWORDS = {
    "Office supplies": ["staples", "paper", "ink", "toner", "supplies", "printer"],
    "Software & subscriptions": ["subscription", "saas", "license", "software", "adobe", "microsoft 365"],
    "Travel": ["airline", "flight", "uber", "lyft", "hotel", "mileage", "parking"],
    "Meals & entertainment": ["restaurant", "coffee", "meal", "catering"],
    "Equipment": ["laptop", "monitor", "desk", "chair", "hardware"],
    "Professional services": ["legal", "accounting", "consulting", "contractor"],
}


def categorize_expense(description: str) -> dict:
    text = description.lower()
    for category, keywords in CATEGORY_KEYWORDS.items():
        for kw in keywords:
            if kw in text:
                return {"category": category, "matchedKeyword": kw, "method": "rule-based classifier"}
    return {"category": "Uncategorized", "matchedKeyword": None, "method": "rule-based classifier"}


# --- Return prioritization scoring (mirrors lib/mockData.ts scoreReturn() on
# the frontend, so both layers agree on "what should I work on right now") ---
STATUS_WEIGHT = {
    "client_action_needed": 3,
    "pending_review": 2.5,
    "in_preparation": 1.5,
}
URGENCY_WEIGHT = {"high": 3, "medium": 2, "low": 1}


def score_return(status: str, urgency: str, due_date: date, today: date | None = None) -> float:
    today = today or date.today()
    days_left = max(0, (due_date - today).days) if due_date else 999
    urgency_w = URGENCY_WEIGHT.get(urgency, 1)
    status_w = STATUS_WEIGHT.get(status, 1)
    due_score = 4 if days_left <= 14 else 2.5 if days_left <= 30 else 1.2 if days_left <= 60 else 0.5
    return round(urgency_w * 1.4 + status_w * 1.6 + due_score * 2, 2)
