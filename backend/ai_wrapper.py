"""
AI wrapper module.

This is the piece the job description calls out directly:
"Exposure to OpenAI, Anthropic, Groq, or Gemini APIs to create AI wrapper apps."

Provider priority: Groq first (genuinely free tier, no billing required), then
Anthropic if you've set that up instead. If neither key is present, this falls
back to a deterministic canned explanation so the app never breaks in front of
an interviewer.

IMPORTANT: each provider has its OWN model names - they are not interchangeable.
  Groq models:      "llama-3.3-70b-versatile", "llama-3.1-8b-instant", "gemma2-9b-it"
  Anthropic models: "claude-sonnet-4-5", "claude-opus-4-5", "claude-haiku-4-5"
Using a Groq key with an Anthropic model name (or vice versa) will fail -
the MODEL constants below are matched to their SDK client, so if you swap
providers, change the MODEL constant for that provider too, not just the key.
"""
import os

try:
    from groq import Groq
except ImportError:  # pragma: no cover
    Groq = None

try:
    import anthropic
except ImportError:  # pragma: no cover
    anthropic = None

GROQ_MODEL = "gemma2-9b-it"
ANTHROPIC_MODEL = "claude-sonnet-4-5"


def _fallback_explanation(field_label: str, value: str, confidence: float, reason: str = "no API key set") -> dict:
    return {
        "source": f"fallback ({reason})",
        "summary": f"'{field_label}' was extracted as {value} with {int(confidence * 100)}% confidence.",
        "reasoning": (
            "This is a canned response used when no LLM API key is configured. "
            "Set GROQ_API_KEY (free, no billing required) or ANTHROPIC_API_KEY "
            "in backend/.env to see a real model-generated explanation here instead."
        ),
        "suggested_action": "Confirm this value against its source document before filing."
        if confidence < 0.85
        else "No action needed — high confidence match.",
    }


def _build_prompt(field_label: str, value: str, confidence: float, raw_source_text: str) -> str:
    return (
        f"A tax-prep tool extracted the value '{value}' for the field "
        f"'{field_label}' from a source document, with {confidence:.0%} confidence. "
        f"Raw extracted text near the value: '{raw_source_text}'. "
        "In 2 short sentences, explain to a CPA reviewing this field (a) what to double-check "
        "if confidence is below 85%, or (b) confirm it looks safe if confidence is high. "
        "Be concrete and brief, no preamble."
    )


def _call_groq(prompt: str, api_key: str) -> str:
    client = Groq(api_key=api_key)
    resp = client.chat.completions.create(
        model=GROQ_MODEL,
        max_tokens=200,
        messages=[{"role": "user", "content": prompt}],
    )
    return resp.choices[0].message.content.strip()


def _call_anthropic(prompt: str, api_key: str) -> str:
    client = anthropic.Anthropic(api_key=api_key)
    resp = client.messages.create(
        model=ANTHROPIC_MODEL,
        max_tokens=200,
        messages=[{"role": "user", "content": prompt}],
    )
    return "".join(block.text for block in resp.content if block.type == "text").strip()


def explain_field(field_label: str, value: str, confidence: float, raw_source_text: str = "") -> dict:
    """Ask an LLM to explain, in plain language, why an extracted tax field
    should (or shouldn't) be trusted. Tries Groq first (free), then Anthropic,
    then falls back to canned output if neither key is configured."""
    prompt = _build_prompt(field_label, value, confidence, raw_source_text)
    summary = f"'{field_label}' was extracted as {value} with {int(confidence * 100)}% confidence."
    suggested_action = (
        "Confirm this value against its source document before filing."
        if confidence < 0.85
        else "No action needed — high confidence match."
    )

    groq_key = os.environ.get("GROQ_API_KEY")
    if groq_key and Groq is not None:
        try:
            reasoning = _call_groq(prompt, groq_key)
            return {"source": f"live call to Groq ({GROQ_MODEL})", "summary": summary, "reasoning": reasoning, "suggested_action": suggested_action}
        except Exception as e:
            print(f"[ai_wrapper] Groq call failed ({e.__class__.__name__}), trying next provider.")

    anthropic_key = os.environ.get("ANTHROPIC_API_KEY")
    if anthropic_key and anthropic is not None:
        try:
            reasoning = _call_anthropic(prompt, anthropic_key)
            return {"source": f"live call to Anthropic ({ANTHROPIC_MODEL})", "summary": summary, "reasoning": reasoning, "suggested_action": suggested_action}
        except Exception as e:
            print(f"[ai_wrapper] Anthropic call failed ({e.__class__.__name__}), falling back to canned response.")
            return _fallback_explanation(field_label, value, confidence, reason=f"API call failed: {e.__class__.__name__}")

    return _fallback_explanation(field_label, value, confidence)
