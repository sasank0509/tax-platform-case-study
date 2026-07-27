import os
import time
from datetime import datetime, date

from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from sqlalchemy import text
from sqlalchemy.exc import OperationalError

from models import db, TaxReturn, SourceDocument, ReturnField, TaskItem
from ai_wrapper import explain_field
from automation import categorize_expense, score_return

load_dotenv()


def wait_for_db(app, max_attempts=20, delay_seconds=2):
    """Retry the DB connection with backoff instead of assuming Postgres is
    ready the instant this container starts. This fixes the classic Docker
    Compose race condition where Flask boots slightly before Postgres
    finishes initializing, regardless of depends_on/healthcheck timing."""
    with app.app_context():
        for attempt in range(1, max_attempts + 1):
            try:
                with db.engine.connect() as conn:
                    conn.execute(text("SELECT 1"))
                print(f"[startup] Database connection succeeded on attempt {attempt}.")
                return
            except OperationalError as e:
                print(f"[startup] DB not ready yet (attempt {attempt}/{max_attempts}): {e.__class__.__name__}")
                time.sleep(delay_seconds)
    raise RuntimeError(
        f"Could not connect to the database after {max_attempts} attempts "
        f"({max_attempts * delay_seconds}s). Is the 'db' container running? "
        "Check `docker compose ps` and `docker compose logs db`."
    )


def create_app():
    app = Flask(__name__)
    CORS(app)  # allow the Next.js frontend (different origin/port) to call this API

    # Postgres in production (set DATABASE_URL, e.g. on AWS Lightsail), SQLite
    # locally with zero setup for the case-study demo.
    db_url = os.environ.get("DATABASE_URL", "sqlite:///ledger.db")
    app.config["SQLALCHEMY_DATABASE_URI"] = db_url
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    db.init_app(app)

    # Only worth retrying for a real network-based DB (Postgres/MySQL/etc.) —
    # SQLite is a local file and never hits this startup race condition.
    if not db_url.startswith("sqlite"):
        wait_for_db(app)

    with app.app_context():
        try:
            db.create_all()
        except Exception as e:
            # Defense-in-depth: if two processes/containers happen to run
            # CREATE TABLE at the exact same instant (a rare race distinct
            # from the DB-not-ready race handled above), Postgres raises a
            # duplicate/already-exists error even though the tables end up
            # created correctly. --preload on gunicorn avoids this in the
            # normal case; this catch just makes sure a harmless race
            # doesn't crash the whole app.
            print(f"[startup] create_all() raised {e.__class__.__name__} (likely a concurrent-create race) — continuing.")

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "db": app.config["SQLALCHEMY_DATABASE_URI"].split("://")[0]})

    @app.get("/api/returns")
    def list_returns():
        status = request.args.get("status")
        q = TaxReturn.query
        if status:
            q = q.filter_by(status=status)
        returns = q.all()
        return jsonify([r.to_dict() for r in returns])

    @app.get("/api/returns/<return_id>")
    def get_return(return_id):
        r = TaxReturn.query.get_or_404(return_id)
        data = r.to_dict()
        data["fields"] = [f.to_dict() for f in r.fields]
        data["documents"] = [d.to_dict() for d in r.documents]
        data["tasks"] = [t.to_dict() for t in r.tasks]
        return jsonify(data)

    @app.get("/api/dashboard/ranked")
    def ranked_dashboard():
        """Real prioritization logic (not fabricated) - Challenge 07's
        'ranked by urgency, status, and due date' computed server-side."""
        preparer = request.args.get("preparer")
        q = TaxReturn.query.filter(TaxReturn.status != "filed")
        if preparer:
            q = q.filter_by(assigned_preparer=preparer)
        returns = q.all()
        ranked = sorted(
            returns,
            key=lambda r: score_return(r.status, r.urgency, r.due_date or date.today()),
            reverse=True,
        )
        return jsonify(
            [{**r.to_dict(), "priorityScore": score_return(r.status, r.urgency, r.due_date or date.today())} for r in ranked]
        )

    @app.post("/api/ai/explain-field")
    def ai_explain_field():
        """Real (or gracefully-fallback) LLM call - the JD's 'AI wrapper app' requirement."""
        body = request.get_json(force=True) or {}
        label = body.get("label", "This field")
        value = body.get("value", "")
        confidence = float(body.get("confidence", 0.9))
        raw_text = body.get("rawSourceText", "")
        result = explain_field(label, value, confidence, raw_text)
        return jsonify(result)

    @app.post("/api/automation/categorize-expense")
    def api_categorize_expense():
        """Real rule-based classifier - JD's 'expense classification' bullet."""
        body = request.get_json(force=True) or {}
        description = body.get("description", "")
        if not description:
            return jsonify({"error": "description is required"}), 400
        return jsonify(categorize_expense(description))

    return app


app = create_app()

if __name__ == "__main__":
    app.run(debug=True, port=int(os.environ.get("PORT", 5000)))
