from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class TaxReturn(db.Model):
    __tablename__ = "returns"

    id = db.Column(db.String(64), primary_key=True)
    client_name = db.Column(db.String(120), nullable=False)
    entity_type = db.Column(db.String(20), nullable=False)  # Individual | Business
    tax_year = db.Column(db.Integer, nullable=False)
    status = db.Column(db.String(40), nullable=False, default="not_started")
    assigned_preparer = db.Column(db.String(120))
    assigned_reviewer = db.Column(db.String(120))
    due_date = db.Column(db.Date)
    urgency = db.Column(db.String(10), default="medium")  # low | medium | high
    blocking_reason = db.Column(db.String(255))
    progress_pct = db.Column(db.Integer, default=0)

    fields = db.relationship("ReturnField", backref="tax_return", cascade="all, delete-orphan")
    documents = db.relationship("SourceDocument", backref="tax_return", cascade="all, delete-orphan")
    tasks = db.relationship("TaskItem", backref="tax_return", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "clientName": self.client_name,
            "entityType": self.entity_type,
            "taxYear": self.tax_year,
            "status": self.status,
            "assignedPreparer": self.assigned_preparer,
            "assignedReviewer": self.assigned_reviewer,
            "dueDate": self.due_date.isoformat() if self.due_date else None,
            "urgency": self.urgency,
            "blockingReason": self.blocking_reason,
            "progressPct": self.progress_pct,
        }


class SourceDocument(db.Model):
    __tablename__ = "documents"

    id = db.Column(db.String(64), primary_key=True)
    return_id = db.Column(db.String(64), db.ForeignKey("returns.id"), nullable=False)
    name = db.Column(db.String(255), nullable=False)
    doc_type = db.Column(db.String(40))
    uploaded_by = db.Column(db.String(120))
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)
    pages = db.Column(db.Integer, default=1)

    def to_dict(self):
        return {
            "id": self.id,
            "returnId": self.return_id,
            "name": self.name,
            "type": self.doc_type,
            "uploadedBy": self.uploaded_by,
            "uploadedAt": self.uploaded_at.isoformat() if self.uploaded_at else None,
            "pages": self.pages,
        }


class ReturnField(db.Model):
    __tablename__ = "return_fields"

    id = db.Column(db.String(64), primary_key=True)
    return_id = db.Column(db.String(64), db.ForeignKey("returns.id"), nullable=False)
    label = db.Column(db.String(255), nullable=False)
    value = db.Column(db.String(120))
    data_state = db.Column(db.String(20), default="editable")  # ai_generated|verified|locked|editable|needs_review
    confidence = db.Column(db.Float)
    source_document_id = db.Column(db.String(64))

    def to_dict(self):
        return {
            "id": self.id,
            "returnId": self.return_id,
            "label": self.label,
            "value": self.value,
            "dataState": self.data_state,
            "confidence": self.confidence,
            "sourceDocumentId": self.source_document_id,
        }


class TaskItem(db.Model):
    __tablename__ = "tasks"

    id = db.Column(db.String(64), primary_key=True)
    return_id = db.Column(db.String(64), db.ForeignKey("returns.id"), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    owner = db.Column(db.String(20))  # client|preparer|reviewer
    owner_name = db.Column(db.String(120))
    urgency = db.Column(db.String(10), default="medium")
    status = db.Column(db.String(20), default="open")  # open|blocked|done

    def to_dict(self):
        return {
            "id": self.id,
            "returnId": self.return_id,
            "title": self.title,
            "owner": self.owner,
            "ownerName": self.owner_name,
            "urgency": self.urgency,
            "status": self.status,
        }
