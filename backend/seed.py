"""Populate the database with the same demo data the Next.js frontend uses,
so the two layers agree when the frontend is wired up to call this API."""
from datetime import date
from app import create_app
from models import db, TaxReturn, SourceDocument, ReturnField, TaskItem

app = create_app()

with app.app_context():
    db.drop_all()
    db.create_all()

    hero = TaxReturn(
        id="ret_kim_2025",
        client_name="Dana Kim",
        entity_type="Individual",
        tax_year=2025,
        status="client_action_needed",
        assigned_preparer="Priya Singh",
        assigned_reviewer="Alan Chen",
        due_date=date(2026, 4, 15),
        urgency="high",
        blocking_reason="Waiting on Dana to confirm the home-office receipt total.",
        progress_pct=62,
    )
    db.session.add(hero)

    docs = [
        SourceDocument(id="doc_w2_kim", return_id=hero.id, name="Bright Path Media - W-2 (2025).pdf", doc_type="W-2", uploaded_by="Dana Kim", pages=1),
        SourceDocument(id="doc_1099int_kim", return_id=hero.id, name="Horizon Credit Union - 1099-INT (2025).pdf", doc_type="1099-INT", uploaded_by="Dana Kim", pages=1),
        SourceDocument(id="doc_receipt_kim", return_id=hero.id, name="Home office supplies - receipt bundle.pdf", doc_type="Receipt", uploaded_by="Dana Kim", pages=3),
    ]
    db.session.add_all(docs)

    fields = [
        ReturnField(id="f_wages", return_id=hero.id, label="Form 1040, Line 1a - Wages", value="$98,430.00", data_state="verified", source_document_id="doc_w2_kim"),
        ReturnField(id="f_interest", return_id=hero.id, label="Schedule B, Line 1 - Taxable interest", value="$412.18", data_state="ai_generated", confidence=0.97, source_document_id="doc_1099int_kim"),
        ReturnField(id="f_homeoffice", return_id=hero.id, label="Schedule C, Line 27a - Home office supplies", value="$318.44", data_state="needs_review", confidence=0.61, source_document_id="doc_receipt_kim"),
    ]
    db.session.add_all(fields)

    tasks = [
        TaskItem(id="t1", return_id=hero.id, title="Confirm home office receipt total", owner="client", owner_name="Dana Kim", urgency="high", status="open"),
        TaskItem(id="t3", return_id=hero.id, title="Partner review: Schedule C", owner="reviewer", owner_name="Alan Chen", urgency="medium", status="blocked"),
    ]
    db.session.add_all(tasks)

    # A handful of extra returns so /api/dashboard/ranked has something to rank
    import random
    random.seed(42)
    names = ["Alex Nguyen", "Jordan Patel", "Sam Garcia", "Taylor Reyes", "Morgan Okafor"]
    statuses = ["gathering_documents", "in_preparation", "pending_review", "client_action_needed", "ready_to_file"]
    for i, name in enumerate(names):
        db.session.add(
            TaxReturn(
                id=f"ret_seed_{i}",
                client_name=name,
                entity_type="Individual",
                tax_year=2025,
                status=random.choice(statuses),
                assigned_preparer="Priya Singh",
                due_date=date(2026, 3, 1 + i * 5),
                urgency=random.choice(["low", "medium", "high"]),
                progress_pct=random.randint(10, 90),
            )
        )

    db.session.commit()
    print("Seeded database with demo returns, documents, fields, and tasks.")
