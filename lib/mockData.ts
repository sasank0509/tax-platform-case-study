import {
  User,
  SourceDocument,
  ReturnField,
  AIInsight,
  TaskItem,
  Message,
  Thread,
  TaxReturn,
} from "./types";

// ---------- Users / Roles (Challenge 05) ----------
export const users: User[] = [
  { id: "u_client_kim", name: "Dana Kim", roles: ["client"], title: "Individual Client", avatarInitials: "DK" },
  { id: "u_biz_ortega", name: "Marcus Ortega", roles: ["business_owner"], title: "Owner, Ortega Landscaping LLC", avatarInitials: "MO" },
  {
    id: "u_prep_singh",
    name: "Priya Singh",
    roles: ["preparer", "client"],
    title: "Senior Tax Preparer",
    avatarInitials: "PS",
    firmEmployeeWithOwnReturn: true,
  },
  { id: "u_rev_chen", name: "Alan Chen", roles: ["reviewer"], title: "Review Partner", avatarInitials: "AC" },
  { id: "u_admin_lopez", name: "Renee Lopez", roles: ["admin"], title: "Firm Administrator", avatarInitials: "RL" },
  { id: "u_staff_park", name: "Jordan Park", roles: ["seasonal_staff"], title: "Seasonal Preparer", avatarInitials: "JP" },
];

// ---------- Hero return: Dana Kim, 2025, Individual (deep-detail example) ----------
export const HERO_RETURN_ID = "ret_kim_2025";

export const heroDocuments: SourceDocument[] = [
  {
    id: "doc_w2_kim",
    name: "Bright Path Media - W-2 (2025).pdf",
    type: "W-2",
    uploadedBy: "Dana Kim",
    uploadedAt: "2026-01-18T14:02:00Z",
    pages: 1,
    returnId: HERO_RETURN_ID,
    regions: [
      {
        page: 1,
        label: "Box 1 - Wages, tips, other comp.",
        boundingBox: { x: 58, y: 22, w: 34, h: 6 },
        rawText: "1  Wages, tips, other compensation   98,430.00",
      },
      {
        page: 1,
        label: "Box 2 - Federal income tax withheld",
        boundingBox: { x: 58, y: 30, w: 34, h: 6 },
        rawText: "2  Federal income tax withheld   14,220.00",
      },
      {
        page: 1,
        label: "Box 17 - State income tax",
        boundingBox: { x: 58, y: 70, w: 34, h: 6 },
        rawText: "17  State income tax   3,105.00",
      },
    ],
  },
  {
    id: "doc_1099int_kim",
    name: "Horizon Credit Union - 1099-INT (2025).pdf",
    type: "1099-INT",
    uploadedBy: "Dana Kim",
    uploadedAt: "2026-01-20T09:15:00Z",
    pages: 1,
    returnId: HERO_RETURN_ID,
    regions: [
      {
        page: 1,
        label: "Box 1 - Interest income",
        boundingBox: { x: 60, y: 24, w: 30, h: 6 },
        rawText: "1  Interest income   412.18",
      },
    ],
  },
  {
    id: "doc_1099nec_kim",
    name: "Willow & Co Freelance - 1099-NEC (2025).pdf",
    type: "1099-NEC",
    uploadedBy: "Dana Kim",
    uploadedAt: "2026-01-22T11:40:00Z",
    pages: 1,
    returnId: HERO_RETURN_ID,
    regions: [
      {
        page: 1,
        label: "Box 1 - Nonemployee compensation",
        boundingBox: { x: 60, y: 26, w: 30, h: 6 },
        rawText: "1  Nonemployee compensation   6,750.00",
      },
    ],
  },
  {
    id: "doc_receipt_kim",
    name: "Home office supplies - receipt bundle.pdf",
    type: "Receipt",
    uploadedBy: "Dana Kim",
    uploadedAt: "2026-01-25T16:03:00Z",
    pages: 3,
    returnId: HERO_RETURN_ID,
    regions: [
      {
        page: 2,
        label: "Office supplies subtotal",
        boundingBox: { x: 40, y: 55, w: 25, h: 5 },
        rawText: "Subtotal: 318.44",
      },
    ],
  },
];

export const heroFields: ReturnField[] = [
  {
    id: "f_wages",
    label: "Form 1040, Line 1a - Wages",
    value: "$98,430.00",
    dataState: "verified",
    sourceDocumentId: "doc_w2_kim",
    sourceRegionLabel: "Box 1 - Wages, tips, other comp.",
    transformations: [{ step: "Direct copy", detail: "Box 1 value copied as-is to Line 1a." }],
  },
  {
    id: "f_withholding",
    label: "Form 1040, Line 25a - Federal withholding",
    value: "$14,220.00",
    dataState: "verified",
    sourceDocumentId: "doc_w2_kim",
    sourceRegionLabel: "Box 2 - Federal income tax withheld",
    transformations: [{ step: "Direct copy", detail: "Box 2 value copied as-is to Line 25a." }],
  },
  {
    id: "f_interest",
    label: "Schedule B, Line 1 - Taxable interest",
    value: "$412.18",
    dataState: "ai_generated",
    confidence: 0.97,
    sourceDocumentId: "doc_1099int_kim",
    sourceRegionLabel: "Box 1 - Interest income",
    transformations: [{ step: "Extraction", detail: "Extracted from 1099-INT Box 1 via document parser." }],
  },
  {
    id: "f_nec",
    label: "Schedule C, Line 1 - Gross receipts",
    value: "$6,750.00",
    dataState: "ai_generated",
    confidence: 0.94,
    sourceDocumentId: "doc_1099nec_kim",
    sourceRegionLabel: "Box 1 - Nonemployee compensation",
    transformations: [{ step: "Extraction", detail: "Extracted from 1099-NEC Box 1." }],
  },
  {
    id: "f_homeoffice",
    label: "Schedule C, Line 27a - Home office supplies",
    value: "$318.44",
    dataState: "needs_review",
    confidence: 0.61,
    sourceDocumentId: "doc_receipt_kim",
    sourceRegionLabel: "Office supplies subtotal",
    transformations: [
      { step: "OCR extraction", detail: "Subtotal read from scanned receipt bundle, page 2." },
      { step: "Categorization", detail: "Classified as office-supply expense based on line-item text." },
    ],
  },
  {
    id: "f_state_tax",
    label: "Schedule A, Line 5a - State income tax paid",
    value: "$3,105.00",
    dataState: "editable",
    sourceDocumentId: "doc_w2_kim",
    sourceRegionLabel: "Box 17 - State income tax",
    transformations: [{ step: "Direct copy", detail: "Box 17 value copied to Schedule A; editable if itemizing." }],
  },
  {
    id: "f_standard_ded",
    label: "Form 1040, Line 12 - Standard deduction",
    value: "$14,600.00",
    dataState: "locked",
    transformations: [{ step: "Statutory constant", detail: "2025 single-filer standard deduction; not user-editable." }],
  },
];

export const heroInsights: AIInsight[] = [
  {
    id: "ai_home_office",
    fieldId: "f_homeoffice",
    kind: "extraction",
    summary: "Home office supply total extracted with moderate confidence",
    reasoning:
      "The receipt bundle is a phone-scanned image with partial glare over the subtotal line on page 2. The model read \"318.44\" but the leading digit sits close to a fold in the paper.",
    evidence: ["Receipt bundle, page 2, subtotal line", "Matches vendor line items for office supply SKUs"],
    confidence: 0.61,
    suggestedAction: "Open the source region and confirm the digits against the original receipt before filing.",
    status: "unreviewed",
  },
  {
    id: "ai_schedule_c_flag",
    kind: "warning",
    summary: "Schedule C shows two income sources with no matching expense categories yet",
    reasoning:
      "Freelance nonemployee compensation of $6,750 has no mileage, software, or supply expenses logged aside from the home-office item, which is lower than typical for similar freelance profiles in our historical filings.",
    evidence: ["Schedule C gross receipts: $6,750.00", "Only 1 of 6 common expense categories populated"],
    confidence: 0.78,
    suggestedAction: "Ask Dana whether she has additional deductible business expenses (software, mileage, equipment).",
    status: "unreviewed",
  },
  {
    id: "ai_itemize_rec",
    kind: "recommendation",
    summary: "Standard deduction likely still beats itemizing for this return",
    reasoning:
      "Combined itemizable amounts identified so far ($3,105 state tax + estimated $0 mortgage interest) fall well short of the $14,600 standard deduction threshold for a single filer in 2025.",
    evidence: ["Schedule A, state tax paid: $3,105.00", "No 1098 mortgage interest document on file"],
    confidence: 0.88,
    suggestedAction: "Keep the standard deduction unless Dana uploads a 1098 or additional itemizable receipts.",
    status: "unreviewed",
  },
];

export const heroThreads: Thread[] = [
  {
    id: "th_home_office",
    returnId: HERO_RETURN_ID,
    subject: "Confirming the home office receipt total",
    linkedDocumentId: "doc_receipt_kim",
    linkedIssue: "f_homeoffice",
    owner: "Dana Kim",
    ownerRole: "client",
    status: "waiting_on_client",
  },
  {
    id: "th_freelance_expenses",
    returnId: HERO_RETURN_ID,
    subject: "Any other freelance expenses for Willow & Co work?",
    linkedIssue: "f_nec",
    owner: "Priya Singh",
    ownerRole: "preparer",
    status: "waiting_on_client",
  },
  {
    id: "th_internal_review",
    returnId: HERO_RETURN_ID,
    subject: "Internal: flag Schedule C for partner review before filing",
    owner: "Priya Singh",
    ownerRole: "preparer",
    status: "open",
  },
];

export const heroMessages: Message[] = [
  {
    id: "m1",
    returnId: HERO_RETURN_ID,
    threadId: "th_home_office",
    authorId: "u_prep_singh",
    authorName: "Priya Singh",
    visibility: "client_visible",
    body: "Hi Dana — quick one. Your receipt scan for office supplies shows $318.44 but a fold in the photo makes the first digit tricky to confirm. Could you re-check the total or send a clearer photo?",
    timestamp: "2026-01-26T10:02:00Z",
    linkedDocumentId: "doc_receipt_kim",
    linkedFieldId: "f_homeoffice",
  },
  {
    id: "m2",
    returnId: HERO_RETURN_ID,
    threadId: "th_home_office",
    authorId: "u_client_kim",
    authorName: "Dana Kim",
    visibility: "client_visible",
    body: "Good catch, let me dig up the original receipt tonight and confirm.",
    timestamp: "2026-01-26T18:47:00Z",
    linkedDocumentId: "doc_receipt_kim",
  },
  {
    id: "m3",
    returnId: HERO_RETURN_ID,
    threadId: "th_freelance_expenses",
    authorId: "u_prep_singh",
    authorName: "Priya Singh",
    visibility: "client_visible",
    body: "Did you have any other business expenses for the Willow & Co freelance work — software, mileage, equipment? Want to make sure we're not leaving deductions on the table.",
    timestamp: "2026-01-27T09:10:00Z",
    linkedFieldId: "f_nec",
  },
  {
    id: "m4",
    returnId: HERO_RETURN_ID,
    threadId: "th_internal_review",
    authorId: "u_prep_singh",
    authorName: "Priya Singh",
    visibility: "internal",
    body: "Alan — flagging this Schedule C for your review once Dana confirms the receipt total. Low-confidence OCR field, want a second set of eyes before we finalize.",
    timestamp: "2026-01-27T09:12:00Z",
  },
];

export const heroTasks: TaskItem[] = [
  {
    id: "t1",
    returnId: HERO_RETURN_ID,
    title: "Confirm home office receipt total",
    owner: "client",
    ownerName: "Dana Kim",
    dueDate: "2026-01-30",
    urgency: "high",
    status: "open",
    linkedDocumentId: "doc_receipt_kim",
    linkedMessageId: "m1",
  },
  {
    id: "t2",
    returnId: HERO_RETURN_ID,
    title: "List any additional freelance expenses",
    owner: "client",
    ownerName: "Dana Kim",
    dueDate: "2026-01-31",
    urgency: "medium",
    status: "open",
    linkedMessageId: "m3",
  },
  {
    id: "t3",
    returnId: HERO_RETURN_ID,
    title: "Partner review: Schedule C",
    owner: "reviewer",
    ownerName: "Alan Chen",
    urgency: "medium",
    status: "blocked",
    linkedMessageId: "m4",
  },
];

export const heroReturn: TaxReturn = {
  id: HERO_RETURN_ID,
  clientName: "Dana Kim",
  entityType: "Individual",
  taxYear: 2025,
  status: "client_action_needed",
  assignedPreparer: "Priya Singh",
  assignedReviewer: "Alan Chen",
  dueDate: "2026-04-15",
  urgency: "high",
  blockingReason: "Waiting on Dana to confirm the home-office receipt total.",
  progressPct: 62,
  fields: heroFields,
};

// ---------- Brand new client (Challenge 03 - first run experience) ----------
export const NEW_CLIENT_RETURN_ID = "ret_new_client_2025";

export const newClientReturn: TaxReturn = {
  id: NEW_CLIENT_RETURN_ID,
  clientName: "Theo Ramirez",
  entityType: "Individual",
  taxYear: 2025,
  status: "not_started",
  assignedPreparer: "Priya Singh",
  dueDate: "2026-04-15",
  urgency: "medium",
  progressPct: 0,
  fields: [],
};

export const newClientTasks: TaskItem[] = [
  {
    id: "nt1",
    returnId: NEW_CLIENT_RETURN_ID,
    title: "Upload last year's tax return (optional but helpful)",
    owner: "client",
    ownerName: "Theo Ramirez",
    urgency: "low",
    status: "open",
  },
  {
    id: "nt2",
    returnId: NEW_CLIENT_RETURN_ID,
    title: "Upload your W-2 or most recent pay stub",
    owner: "client",
    ownerName: "Theo Ramirez",
    urgency: "high",
    status: "open",
  },
  {
    id: "nt3",
    returnId: NEW_CLIENT_RETURN_ID,
    title: "Answer 6 quick questions about your household",
    owner: "client",
    ownerName: "Theo Ramirez",
    urgency: "high",
    status: "open",
  },
];

// ---------- Bulk generated data for scale (Challenge 09) & dashboard prioritization (Challenge 07) ----------
const FIRST_NAMES = ["Alex", "Jordan", "Sam", "Taylor", "Morgan", "Casey", "Riley", "Jamie", "Drew", "Quinn", "Avery", "Reese", "Skyler", "Rowan", "Sasha", "Blake", "Cameron", "Emerson", "Harper", "Kendall"];
const LAST_NAMES = ["Nguyen", "Patel", "Garcia", "Kowalski", "Reyes", "Okafor", "Larsen", "Fournier", "Haddad", "Ibrahim", "Costa", "Whitfield", "Novak", "Petrov", "Alvarado", "Sund", "Marsh", "Trần", "Ochieng", "Dubois"];
const STATUSES: TaxReturn["status"][] = ["not_started", "gathering_documents", "in_preparation", "pending_review", "client_action_needed", "ready_to_file", "filed"];
const URGENCY: TaxReturn["urgency"][] = ["low", "medium", "high"];
const PREPARERS = ["Priya Singh", "Jordan Park", "Miguel Santos", "Ellen Cho"];

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function generateBulkReturns(count = 240): TaxReturn[] {
  const rand = seededRandom(42);
  const out: TaxReturn[] = [];
  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
    const last = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
    const status = STATUSES[Math.floor(rand() * STATUSES.length)];
    const urgency = URGENCY[Math.floor(rand() * URGENCY.length)];
    const progress =
      status === "filed" ? 100 : status === "ready_to_file" ? 92 : status === "pending_review" ? 78 : status === "client_action_needed" ? 55 : status === "in_preparation" ? 40 : status === "gathering_documents" ? 15 : 2;
    const dueOffsetDays = Math.floor(rand() * 75) - 10;
    const due = new Date(2026, 3, 15);
    due.setDate(due.getDate() + dueOffsetDays - 75);
    out.push({
      id: `ret_bulk_${i}`,
      clientName: `${first} ${last}`,
      entityType: rand() > 0.75 ? "Business" : "Individual",
      taxYear: 2025,
      status,
      assignedPreparer: PREPARERS[Math.floor(rand() * PREPARERS.length)],
      dueDate: due.toISOString().slice(0, 10),
      urgency,
      progressPct: progress,
      blockingReason:
        status === "client_action_needed" ? "Waiting on client-provided documents." : undefined,
      fields: [],
    });
  }
  return out;
}

export function generateBulkDocuments(returns: TaxReturn[]): SourceDocument[] {
  const rand = seededRandom(7);
  const types: SourceDocument["type"][] = ["W-2", "1099-INT", "1099-NEC", "1098", "K-1", "Receipt", "Prior Year Return"];
  const docs: SourceDocument[] = [];
  returns.forEach((r, idx) => {
    const numDocs = 1 + Math.floor(rand() * 4);
    for (let j = 0; j < numDocs; j++) {
      const t = types[Math.floor(rand() * types.length)];
      docs.push({
        id: `doc_bulk_${idx}_${j}`,
        name: `${r.clientName} - ${t} (${r.taxYear}).pdf`,
        type: t,
        uploadedBy: r.clientName,
        uploadedAt: new Date(2026, 0, 5 + (idx % 20)).toISOString(),
        pages: 1 + Math.floor(rand() * 3),
        returnId: r.id,
        regions: [],
      });
    }
  });
  return docs;
}

export const bulkReturns = generateBulkReturns();
export const bulkDocuments = generateBulkDocuments(bulkReturns);

export const allReturns: TaxReturn[] = [heroReturn, newClientReturn, ...bulkReturns];

// ---------- Dashboard prioritization logic (Challenge 07) ----------
// A small real scoring function (not fabricated data) that ranks returns by urgency,
// days-until-due, and blocking status so "what should I work on right now" is a computed
// answer rather than a hand-picked list.
export function scoreReturn(r: TaxReturn, today = new Date(2026, 1, 2)): number {
  const due = new Date(r.dueDate);
  const daysLeft = Math.max(0, Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
  const urgencyWeight = r.urgency === "high" ? 3 : r.urgency === "medium" ? 2 : 1;
  const statusWeight =
    r.status === "client_action_needed" ? 3 : r.status === "pending_review" ? 2.5 : r.status === "in_preparation" ? 1.5 : 1;
  const dueScore = daysLeft <= 14 ? 4 : daysLeft <= 30 ? 2.5 : daysLeft <= 60 ? 1.2 : 0.5;
  return urgencyWeight * 1.4 + statusWeight * 1.6 + dueScore * 2;
}

export function rankReturnsForPreparer(preparerName: string): TaxReturn[] {
  return allReturns
    .filter((r) => r.assignedPreparer === preparerName && r.status !== "filed")
    .sort((a, b) => scoreReturn(b) - scoreReturn(a));
}

export const allDocuments: SourceDocument[] = [...heroDocuments, ...bulkDocuments];

export function getReturnById(id: string): TaxReturn | undefined {
  return allReturns.find((r) => r.id === id);
}
export function getDocumentsForReturn(returnId: string): SourceDocument[] {
  return allDocuments.filter((d) => d.returnId === returnId);
}
export function getDocumentById(id: string): SourceDocument | undefined {
  return allDocuments.find((d) => d.id === id);
}
