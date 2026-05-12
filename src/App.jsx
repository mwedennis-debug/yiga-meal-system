import { useState, useEffect } from "react";

// ── Color palette & design tokens ──────────────────────────────────────────
const C = {
  bg: "#0D1117",
  surface: "#161B22",
  border: "#21262D",
  borderLight: "#30363D",
  text: "#E6EDF3",
  muted: "#8B949E",
  green: "#3FB950",
  greenDim: "#1A3A22",
  amber: "#E3B341",
  amberDim: "#3A2E1A",
  red: "#F85149",
  redDim: "#3A1C1A",
  blue: "#58A6FF",
  blueDim: "#1A2A3A",
  purple: "#BC8CFF",
  purpleDim: "#2A1A3A",
};

const TAG_COLORS = {
  "Output": { bg: C.blueDim, text: C.blue },
  "Outcome": { bg: C.purpleDim, text: C.purple },
  "Impact": { bg: C.greenDim, text: C.green },
};

// ── MEL Indicators (from MEL plan) ─────────────────────────────────────────
const INDICATORS = [
  { id: "G1", code: "Goal", type: "Impact", label: "% youth actively participating in governance", target2025: null, target2026: null, target2027: 30, overallTarget: 30, unit: "%", baseline: 16 },
  { id: "G2", code: "Goal", type: "Impact", label: "Decisions/policies/initiatives influenced by youth", target2025: 0, target2026: 4, target2027: 6, overallTarget: 6, unit: "#", baseline: 0 },
  { id: "O1", code: "1.0", type: "Outcome", label: "% youth with increased knowledge of governance", target2025: null, target2026: null, target2027: 70, overallTarget: 70, unit: "%", baseline: 59.8 },
  { id: "1.1.1", code: "1.1.1", type: "Output", label: "# youth trained on governance, climate & service delivery", target2025: 315, target2026: 0, target2027: 0, overallTarget: 315, unit: "#", baseline: 0 },
  { id: "1.1.2", code: "1.1.2", type: "Output", label: "# trained youth actively participating in governance", target2025: 115, target2026: 200, target2027: 0, overallTarget: 315, unit: "#", baseline: 0 },
  { id: "1.2.1", code: "1.2.1", type: "Output", label: "# youth reached with informational materials", target2025: 5300, target2026: 7500, target2027: 2200, overallTarget: 15000, unit: "#", baseline: 0 },
  { id: "1.2.2", code: "1.2.2", type: "Output", label: "# youth using materials in governance engagements", target2025: 500, target2026: 2000, target2027: 1248, overallTarget: 3748, unit: "#", baseline: 0 },
  { id: "1.3.1", code: "1.3.1", type: "Output", label: "# youth engaged in youth-led governance platforms", target2025: 5000, target2026: 5000, target2027: 3554, overallTarget: 13554, unit: "#", baseline: 0 },
  { id: "1.3.2", code: "1.3.2", type: "Output", label: "# youth-led policy issue papers presented", target2025: 1, target2026: 4, target2027: 4, overallTarget: 9, unit: "#", baseline: 0 },
  { id: "O2", code: "2.0", type: "Outcome", label: "% youth concerns responded to by LGs within 30 days", target2025: null, target2026: null, target2027: 50, overallTarget: 50, unit: "%", baseline: 41 },
  { id: "O2.2", code: "2.2", type: "Outcome", label: "# response actions by duty bearers on youth issues", target2025: 0, target2026: 3, target2027: 6, overallTarget: 6, unit: "#", baseline: 0 },
  { id: "2.1.1", code: "2.1.1", type: "Output", label: "# duty bearers trained on youth inclusion", target2025: 99, target2026: 0, target2027: 0, overallTarget: 99, unit: "#", baseline: 0 },
  { id: "2.1.2", code: "2.1.2", type: "Output", label: "# district action plans integrating youth perspectives", target2025: 1, target2026: 8, target2027: 0, overallTarget: 9, unit: "#", baseline: 0 },
  { id: "2.2.1", code: "2.2.1", type: "Output", label: "# youth feedback sessions with documented responses", target2025: 76, target2026: 150, target2027: 150, overallTarget: 376, unit: "#", baseline: 0 },
  { id: "2.2.2", code: "2.2.2", type: "Output", label: "# LGs in Karamoja adopting youth feedback mechanisms", target2025: 4, target2026: 5, target2027: 0, overallTarget: 9, unit: "#", baseline: 0 },
];

const DISTRICTS = ["Kotido", "Nabilatuk", "Napak", "Abim", "Nakapiripirit", "Moroto", "Amudat", "Karenga", "Kaabong"];
const SECTORS = ["Health", "Education", "Water", "Roads", "Other"];

// ── Helpers ────────────────────────────────────────────────────────────────
function pct(val, target) {
  if (!target || target === 0) return 0;
  return Math.min(100, Math.round((val / target) * 100));
}
function currentYear() {
  const y = new Date().getFullYear();
  if (y >= 2027) return 2027;
  if (y >= 2026) return 2026;
  return 2025;
}
function getYearTarget(ind) {
  const y = currentYear();
  if (y === 2025) return ind.target2025;
  if (y === 2026) return ind.target2026;
  return ind.target2027;
}

// ── Shared UI components ───────────────────────────────────────────────────
function Card({ children, style }) {
  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.border}`,
      borderRadius: 10, padding: "20px 24px", ...style
    }}>
      {children}
    </div>
  );
}

function Label({ children }) {
  return <div style={{ fontSize: 12, color: C.muted, fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.06em", marginBottom: 6, textTransform: "uppercase" }}>{children}</div>;
}

function Input({ value, onChange, placeholder, type = "text", style }) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width: "100%", boxSizing: "border-box",
        background: C.bg, border: `1px solid ${C.border}`,
        borderRadius: 6, padding: "8px 12px",
        color: C.text, fontSize: 14, fontFamily: "inherit",
        outline: "none", transition: "border 0.15s",
        ...style
      }}
      onFocus={e => e.target.style.borderColor = C.blue}
      onBlur={e => e.target.style.borderColor = C.border}
    />
  );
}

function Textarea({ value, onChange, placeholder, rows = 3 }) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      style={{
        width: "100%", boxSizing: "border-box",
        background: C.bg, border: `1px solid ${C.border}`,
        borderRadius: 6, padding: "8px 12px",
        color: C.text, fontSize: 14, fontFamily: "inherit",
        outline: "none", resize: "vertical", transition: "border 0.15s",
      }}
      onFocus={e => e.target.style.borderColor = C.blue}
      onBlur={e => e.target.style.borderColor = C.border}
    />
  );
}

function Select({ value, onChange, options, placeholder }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        width: "100%", boxSizing: "border-box",
        background: C.bg, border: `1px solid ${C.border}`,
        borderRadius: 6, padding: "8px 12px",
        color: value ? C.text : C.muted, fontSize: 14, fontFamily: "inherit",
        outline: "none",
      }}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function Btn({ children, onClick, variant = "primary", style }) {
  const bg = variant === "primary" ? C.green : variant === "danger" ? C.red : C.border;
  const color = variant === "ghost" ? C.muted : "#0D1117";
  return (
    <button
      onClick={onClick}
      style={{
        background: bg, color, border: "none",
        borderRadius: 6, padding: "9px 18px",
        fontSize: 13, fontWeight: 600, cursor: "pointer",
        fontFamily: "inherit", letterSpacing: "0.02em",
        transition: "opacity 0.15s", ...style
      }}
      onMouseEnter={e => e.target.style.opacity = 0.85}
      onMouseLeave={e => e.target.style.opacity = 1}
    >
      {children}
    </button>
  );
}

function Toast({ msg, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 999,
      background: C.greenDim, border: `1px solid ${C.green}`,
      color: C.green, borderRadius: 8, padding: "12px 20px",
      fontSize: 14, fontWeight: 500,
    }}>
      ✓ {msg}
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <div style={{
      fontSize: 11, fontFamily: "'JetBrains Mono', monospace",
      color: C.blue, letterSpacing: "0.12em", textTransform: "uppercase",
      borderLeft: `3px solid ${C.blue}`, paddingLeft: 10,
      marginBottom: 16, marginTop: 24,
    }}>
      {children}
    </div>
  );
}

function Row({ children, gap = 16 }) {
  return <div style={{ display: "grid", gridTemplateColumns: `repeat(${children.length}, 1fr)`, gap }}>{children}</div>;
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

// ── Participant Table ──────────────────────────────────────────────────────
function ParticipantTable({ data, onChange }) {
  const ages = ["Below 15", "15-30", "31+"];
  const rows = [
    { key: "male", label: "Male (Overall)" },
    { key: "female", label: "Female (Overall)" },
    { key: "maleDisab", label: "Male (with disabilities)" },
    { key: "femaleDisab", label: "Female (with disabilities)" },
  ];
  const total = (rowKey) => ages.reduce((s, a) => s + (parseInt(data[rowKey]?.[a]) || 0), 0);
  const grandTotal = (age) => rows.reduce((s, r) => {
    if (r.key.includes("Disab")) return s;
    return s + (parseInt(data[r.key]?.[age]) || 0);
  }, 0);

  const thStyle = { padding: "8px 12px", fontSize: 12, color: C.muted, fontFamily: "'JetBrains Mono', monospace", textAlign: "center", borderBottom: `1px solid ${C.border}` };
  const tdStyle = { padding: "6px 8px", borderBottom: `1px solid ${C.border}` };

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr>
            <th style={{ ...thStyle, textAlign: "left" }}>Category</th>
            {ages.map(a => <th key={a} style={thStyle}>{a} yrs</th>)}
            <th style={thStyle}>Total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.key}>
              <td style={{ ...tdStyle, color: C.text, fontSize: 12 }}>{r.label}</td>
              {ages.map(a => (
                <td key={a} style={tdStyle}>
                  <input
                    type="number" min="0"
                    value={data[r.key]?.[a] || ""}
                    onChange={e => onChange(r.key, a, e.target.value)}
                    style={{ width: 60, background: C.bg, border: `1px solid ${C.border}`, borderRadius: 4, padding: "4px 6px", color: C.text, fontSize: 13, textAlign: "center", fontFamily: "inherit" }}
                  />
                </td>
              ))}
              <td style={{ ...tdStyle, color: C.green, fontWeight: 600, textAlign: "center" }}>{total(r.key)}</td>
            </tr>
          ))}
          <tr style={{ background: C.bg }}>
            <td style={{ ...tdStyle, color: C.amber, fontWeight: 600, fontSize: 12 }}>TOTAL (Overall)</td>
            {ages.map(a => <td key={a} style={{ ...tdStyle, color: C.amber, textAlign: "center", fontWeight: 600 }}>{grandTotal(a)}</td>)}
            <td style={{ ...tdStyle, color: C.amber, textAlign: "center", fontWeight: 700 }}>
              {ages.reduce((s, a) => s + grandTotal(a), 0)}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

// ── PEER MENTOR FORM ───────────────────────────────────────────────────────
const emptyParticipants = () => ({
  male: {}, female: {}, maleDisab: {}, femaleDisab: {}
});

function PeerMentorForm({ onSubmit }) {
  const [form, setForm] = useState({
    district: "", subCounty: "", parish: "", mentorName: "",
    topics: "", methods: "", phone: "", leadersEngaged: "",
    date: new Date().toISOString().split("T")[0],
    participants: emptyParticipants(),
    issuesRaised: "", decisions: "", challenges: "", wayForward: "",
    verifiedBy: "",
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setParticipant = (row, age, val) => setForm(f => ({
    ...f, participants: { ...f.participants, [row]: { ...f.participants[row], [age]: val } }
  }));

  const totalParticipants = () => {
    const ages = ["Below 15", "15-30", "31+"];
    return ["male", "female"].reduce((s, r) =>
      s + ages.reduce((ss, a) => ss + (parseInt(form.participants[r]?.[a]) || 0), 0), 0);
  };

  const handleSubmit = () => {
    if (!form.district || !form.mentorName || !form.date) {
      alert("Please fill in District, Mentor Name, and Date.");
      return;
    }
    onSubmit({
      type: "peerMentor",
      ...form,
      totalReached: totalParticipants(),
      timestamp: new Date().toISOString(),
    });
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0, color: C.text }}>Peer Mentor Report</h2>
        <p style={{ margin: "4px 0 0", color: C.muted, fontSize: 13 }}>YIGA — Youth Inclusion in Governance & Accountability</p>
      </div>

      <SectionTitle>Section 1 — General Information</SectionTitle>
      <Row>
        <Field label="District *">
          <Select value={form.district} onChange={v => set("district", v)} options={DISTRICTS} placeholder="Select district" />
        </Field>
        <Field label="Sub-County">
          <Input value={form.subCounty} onChange={v => set("subCounty", v)} placeholder="Sub-county name" />
        </Field>
      </Row>
      <Row>
        <Field label="Parish & Village">
          <Input value={form.parish} onChange={v => set("parish", v)} placeholder="Parish / village" />
        </Field>
        <Field label="Peer Mentor Name *">
          <Input value={form.mentorName} onChange={v => set("mentorName", v)} placeholder="Full name" />
        </Field>
      </Row>
      <Row>
        <Field label="Phone Number">
          <Input value={form.phone} onChange={v => set("phone", v)} placeholder="+256..." />
        </Field>
        <Field label="Date of Activity *">
          <Input type="date" value={form.date} onChange={v => set("date", v)} />
        </Field>
      </Row>
      <Field label="Topic(s) Covered">
        <Input value={form.topics} onChange={v => set("topics", v)} placeholder="e.g., Civic rights, Budget advocacy, Service delivery monitoring" />
      </Field>
      <Row>
        <Field label="Methods Used">
          <Input value={form.methods} onChange={v => set("methods", v)} placeholder="e.g., Group discussion, Role play" />
        </Field>
        <Field label="Community Leaders Engaged">
          <Input type="number" value={form.leadersEngaged} onChange={v => set("leadersEngaged", v)} placeholder="0" />
        </Field>
      </Row>

      <SectionTitle>Section 2 — Participants Reached</SectionTitle>
      <ParticipantTable data={form.participants} onChange={setParticipant} />

      <SectionTitle>Section 3 — Session Outcomes</SectionTitle>
      <Field label="Main issues / questions raised and discussed">
        <Textarea value={form.issuesRaised} onChange={v => set("issuesRaised", v)} rows={3} placeholder="Summarise the key issues and questions participants raised..." />
      </Field>
      <Field label="Decisions, commitments or actions agreed">
        <Textarea value={form.decisions} onChange={v => set("decisions", v)} rows={3} placeholder="What was agreed or committed to during the session..." />
      </Field>
      <Field label="Challenges faced during session">
        <Textarea value={form.challenges} onChange={v => set("challenges", v)} rows={2} placeholder="Any obstacles encountered..." />
      </Field>
      <Field label="How were challenges addressed? / Way forward">
        <Textarea value={form.wayForward} onChange={v => set("wayForward", v)} rows={2} placeholder="Steps taken or planned to address challenges..." />
      </Field>

      <SectionTitle>Section 4 — Verification</SectionTitle>
      <Field label="Verified by (Field Officer Name)">
        <Input value={form.verifiedBy} onChange={v => set("verifiedBy", v)} placeholder="Field officer name" />
      </Field>

      <div style={{ marginTop: 24, display: "flex", gap: 12, alignItems: "center" }}>
        <Btn onClick={handleSubmit}>Submit Report</Btn>
        <span style={{ fontSize: 12, color: C.muted }}>
          MEL links: indicators 1.1.1 · 1.1.2 · 1.3.1
        </span>
      </div>
    </div>
  );
}

// ── ACTIVITY REPORT FORM ───────────────────────────────────────────────────
function ActivityReportForm({ onSubmit }) {
  const [form, setForm] = useState({
    activityTitle: "", sites: "", periodFrom: "", periodTo: "",
    submissionDate: new Date().toISOString().split("T")[0],
    background: "", description: "", objectives: "", achievements: "",
    participants: emptyParticipants(),
    genderNotes: "", challenges: [{ challenge: "", measures: "", impact: "" }],
    lessons: "", actions: [{ action: "", responsible: "", deadline: "" }],
    relatedIndicator: "", compiledBy: "", reviewedBy: "", approvedBy: "",
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setParticipant = (row, age, val) => setForm(f => ({
    ...f, participants: { ...f.participants, [row]: { ...f.participants[row], [age]: val } }
  }));

  const addChallenge = () => set("challenges", [...form.challenges, { challenge: "", measures: "", impact: "" }]);
  const setChallenge = (i, k, v) => {
    const c = [...form.challenges]; c[i] = { ...c[i], [k]: v }; set("challenges", c);
  };
  const addAction = () => set("actions", [...form.actions, { action: "", responsible: "", deadline: "" }]);
  const setAction = (i, k, v) => {
    const a = [...form.actions]; a[i] = { ...a[i], [k]: v }; set("actions", a);
  };

  const indicatorOptions = INDICATORS.map(ind => `${ind.code} — ${ind.label}`);

  const handleSubmit = () => {
    if (!form.activityTitle) { alert("Please provide an Activity Title."); return; }
    onSubmit({ type: "activityReport", ...form, timestamp: new Date().toISOString() });
  };

  const thS = { padding: "8px 10px", fontSize: 11, color: C.muted, textAlign: "left", borderBottom: `1px solid ${C.border}`, fontFamily: "'JetBrains Mono', monospace" };
  const tdS = { padding: "6px 6px", borderBottom: `1px solid ${C.border}` };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0, color: C.text }}>Activity Report</h2>
        <p style={{ margin: "4px 0 0", color: C.muted, fontSize: 13 }}>YIGA Project — Restless Development Uganda</p>
      </div>

      <SectionTitle>Section 1 — General Information</SectionTitle>
      <Field label="Activity Title *">
        <Input value={form.activityTitle} onChange={v => set("activityTitle", v)} placeholder="Specific name as per approved work plan" />
      </Field>
      <Row>
        <Field label="Project Sites Visited">
          <Input value={form.sites} onChange={v => set("sites", v)} placeholder="List of locations" />
        </Field>
        <Field label="Submission Date">
          <Input type="date" value={form.submissionDate} onChange={v => set("submissionDate", v)} />
        </Field>
      </Row>
      <Row>
        <Field label="Implementation Period — From">
          <Input type="date" value={form.periodFrom} onChange={v => set("periodFrom", v)} />
        </Field>
        <Field label="Implementation Period — To">
          <Input type="date" value={form.periodTo} onChange={v => set("periodTo", v)} />
        </Field>
      </Row>
      <Field label="Related MEL Indicator">
        <Select value={form.relatedIndicator} onChange={v => set("relatedIndicator", v)} options={indicatorOptions} placeholder="Select indicator this activity tracks" />
      </Field>

      <SectionTitle>Section 2 — Activity Implementation</SectionTitle>
      <Field label="Activity Background">
        <Textarea value={form.background} onChange={v => set("background", v)} rows={3} placeholder="Brief context that led to this activity..." />
      </Field>
      <Field label="Description of Activity">
        <Textarea value={form.description} onChange={v => set("description", v)} rows={3} placeholder="How was this activity carried out..." />
      </Field>
      <Field label="Activity Objectives">
        <Textarea value={form.objectives} onChange={v => set("objectives", v)} rows={2} placeholder="What the activity aimed to achieve..." />
      </Field>
      <Field label="Achievements (include direct quotes from participants)">
        <Textarea value={form.achievements} onChange={v => set("achievements", v)} rows={4} placeholder="Immediate and tangible results. Add participant quotes to back up results..." />
      </Field>

      <SectionTitle>Section 3 — People Reached</SectionTitle>
      <ParticipantTable data={form.participants} onChange={setParticipant} />

      <SectionTitle>Section 4 — Gender, Youth & Other Minority</SectionTitle>
      <Field label="Gender, disability and exclusion — actions and results">
        <Textarea value={form.genderNotes} onChange={v => set("genderNotes", v)} rows={3} placeholder="Describe gender, disability and exclusion issues addressed, actions taken, and results..." />
      </Field>

      <SectionTitle>Section 5 — Challenges</SectionTitle>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, marginBottom: 8 }}>
        <thead>
          <tr>
            <th style={thS}>Challenge</th>
            <th style={thS}>Measures Taken</th>
            <th style={thS}>Impact on Implementation</th>
          </tr>
        </thead>
        <tbody>
          {form.challenges.map((c, i) => (
            <tr key={i}>
              {["challenge", "measures", "impact"].map(k => (
                <td key={k} style={tdS}>
                  <Input value={c[k]} onChange={v => setChallenge(i, k, v)} placeholder="..." />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Btn variant="ghost" onClick={addChallenge} style={{ fontSize: 12 }}>+ Add Row</Btn>

      <SectionTitle>Section 6 — Lessons Learned</SectionTitle>
      <Field label="Key lessons from this activity">
        <Textarea value={form.lessons} onChange={v => set("lessons", v)} rows={3} placeholder="Key insights to inform future planning and implementation..." />
      </Field>

      <SectionTitle>Section 7 — Follow-up Actions</SectionTitle>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, marginBottom: 8 }}>
        <thead>
          <tr>
            <th style={thS}>Action</th>
            <th style={thS}>Responsible Person</th>
            <th style={thS}>Deadline</th>
          </tr>
        </thead>
        <tbody>
          {form.actions.map((a, i) => (
            <tr key={i}>
              <td style={tdS}><Input value={a.action} onChange={v => setAction(i, "action", v)} placeholder="Specific action..." /></td>
              <td style={tdS}><Input value={a.responsible} onChange={v => setAction(i, "responsible", v)} placeholder="Name / role" /></td>
              <td style={tdS}><Input type="date" value={a.deadline} onChange={v => setAction(i, "deadline", v)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <Btn variant="ghost" onClick={addAction} style={{ fontSize: 12 }}>+ Add Row</Btn>

      <SectionTitle>Section 8 — Approval</SectionTitle>
      <Row>
        <Field label="Compiled by"><Input value={form.compiledBy} onChange={v => set("compiledBy", v)} placeholder="Name" /></Field>
        <Field label="Reviewed by (MEL Staff)"><Input value={form.reviewedBy} onChange={v => set("reviewedBy", v)} placeholder="Name" /></Field>
        <Field label="Approved by (Supervisor)"><Input value={form.approvedBy} onChange={v => set("approvedBy", v)} placeholder="Name" /></Field>
      </Row>

      <div style={{ marginTop: 24 }}>
        <Btn onClick={handleSubmit}>Submit Report</Btn>
      </div>
    </div>
  );
}

// ── SERVICE DELIVERY MONITORING FORM ─────────────────────────────────────
const MONITORING_AREAS = [
  {
    area: "Institution governance & administration",
    questions: [
      "Does the facility have a development plan and work plan?",
      "Are staff meetings held?",
      "Are management meetings held?",
      "Are supervisions conducted regularly?",
    ],
  },
  {
    area: "Adequacy & availability of staff",
    questions: [
      "What is the staff-to-client ratio?",
      "How is staff attendance?",
    ],
  },
  {
    area: "Availability of materials",
    questions: ["Are aids (equipment) available and adequate?"],
  },
  {
    area: "Availability of infrastructure",
    questions: [
      "Are key infrastructures available and in good condition?",
      "Are sanitation facilities adequate and in good condition?",
    ],
  },
  {
    area: "Community engagement",
    questions: ["Does the facility regularly engage community members through meetings and collaboration?"],
  },
  {
    area: "Gender & disability inclusion",
    questions: [
      "What is the proportion of females compared to males accessing services?",
      "Does the facility provide gender-responsive and disability-inclusive support?",
    ],
  },
];

function ScoreInput({ value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          onClick={() => onChange(n)}
          style={{
            width: 32, height: 32, borderRadius: 6,
            border: `1px solid ${value === n ? C.blue : C.border}`,
            background: value === n ? C.blueDim : C.bg,
            color: value === n ? C.blue : C.muted,
            fontSize: 13, fontWeight: value === n ? 700 : 400,
            cursor: "pointer", fontFamily: "inherit",
          }}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

function ServiceDeliveryForm({ onSubmit }) {
  const buildScores = () => {
    const s = {};
    MONITORING_AREAS.forEach(ma => ma.questions.forEach(q => { s[q] = 0; }));
    return s;
  };
  const [form, setForm] = useState({
    district: "", subCounty: "", parish: "", sector: "",
    institution: "", officialsPresent: "", monitorName: "",
    date: new Date().toISOString().split("T")[0],
    budgetDisplayed: "", periodMonitored: "", budgetAllocation: "",
    amountReleased: "", fundsOnTime: "", variance: "", budgetRemarks: "",
    scores: buildScores(),
    findings: MONITORING_AREAS.map(ma => ({
      area: ma.area, issue: "", action: "", responsible: "", timeline: "", reviewDate: ""
    })),
    contactName: "", contactTitle: "", contactPhone: "",
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setScore = (q, v) => setForm(f => ({ ...f, scores: { ...f.scores, [q]: v } }));
  const setFinding = (i, k, v) => {
    const findings = [...form.findings]; findings[i] = { ...findings[i], [k]: v };
    setForm(f => ({ ...f, findings }));
  };

  const avgScore = () => {
    const vals = Object.values(form.scores).filter(v => v > 0);
    if (!vals.length) return 0;
    return (vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(1);
  };

  const handleSubmit = () => {
    if (!form.district || !form.monitorName) { alert("Please fill in District and Monitor Name."); return; }
    onSubmit({ type: "serviceDelivery", ...form, avgScore: avgScore(), timestamp: new Date().toISOString() });
  };

  const thS = { padding: "8px 10px", fontSize: 11, color: C.muted, textAlign: "left", borderBottom: `1px solid ${C.border}`, fontFamily: "'JetBrains Mono', monospace" };
  const tdS = { padding: "8px 8px", borderBottom: `1px solid ${C.border}`, verticalAlign: "top" };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0, color: C.text }}>Quarterly Service Delivery Monitoring</h2>
        <p style={{ margin: "4px 0 0", color: C.muted, fontSize: 13 }}>YIGA — Joint monitoring with district leadership</p>
      </div>

      <SectionTitle>Section 1 — General Information</SectionTitle>
      <Row>
        <Field label="District *">
          <Select value={form.district} onChange={v => set("district", v)} options={DISTRICTS} placeholder="Select district" />
        </Field>
        <Field label="Sub-County">
          <Input value={form.subCounty} onChange={v => set("subCounty", v)} placeholder="Sub-county" />
        </Field>
        <Field label="Parish">
          <Input value={form.parish} onChange={v => set("parish", v)} placeholder="Parish" />
        </Field>
      </Row>
      <Row>
        <Field label="Sector Monitored">
          <Select value={form.sector} onChange={v => set("sector", v)} options={SECTORS} placeholder="Select sector" />
        </Field>
        <Field label="Institution / Project Monitored">
          <Input value={form.institution} onChange={v => set("institution", v)} placeholder="Name of institution" />
        </Field>
      </Row>
      <Row>
        <Field label="Local Government Officials Present">
          <Input value={form.officialsPresent} onChange={v => set("officialsPresent", v)} placeholder="Names / titles" />
        </Field>
        <Field label="Name of Monitor *">
          <Input value={form.monitorName} onChange={v => set("monitorName", v)} placeholder="Monitor's full name" />
        </Field>
        <Field label="Date of Activity">
          <Input type="date" value={form.date} onChange={v => set("date", v)} />
        </Field>
      </Row>

      <SectionTitle>Section 2 — Budget Information</SectionTitle>
      <Row>
        <Field label="Is budget information publicly displayed?">
          <Input value={form.budgetDisplayed} onChange={v => set("budgetDisplayed", v)} placeholder="Yes/No — where?" />
        </Field>
        <Field label="Period being monitored">
          <Input value={form.periodMonitored} onChange={v => set("periodMonitored", v)} placeholder="e.g., Q1 2026" />
        </Field>
      </Row>
      <Row>
        <Field label="Budget allocation for period (UGX)">
          <Input type="number" value={form.budgetAllocation} onChange={v => set("budgetAllocation", v)} placeholder="0" />
        </Field>
        <Field label="Amount released (UGX)">
          <Input type="number" value={form.amountReleased} onChange={v => set("amountReleased", v)} placeholder="0" />
        </Field>
      </Row>
      <Row>
        <Field label="Funds released on time?">
          <Select value={form.fundsOnTime} onChange={v => set("fundsOnTime", v)} options={["Yes", "No", "Partial"]} placeholder="Select..." />
        </Field>
        <Field label="Variance (allocation vs spent)">
          <Input value={form.variance} onChange={v => set("variance", v)} placeholder="Amount or %" />
        </Field>
      </Row>
      <Field label="Budget remarks — were funds used for intended purpose?">
        <Textarea value={form.budgetRemarks} onChange={v => set("budgetRemarks", v)} rows={2} placeholder="Explain any irregularities..." />
      </Field>

      <SectionTitle>Section 3 — Service Delivery Status Scoring</SectionTitle>
      <div style={{ fontSize: 12, color: C.muted, marginBottom: 12 }}>
        Score guide: 1 = Very Poor · 2 = Poor · 3 = Fair · 4 = Good · 5 = Very Good
        {avgScore() > 0 && (
          <span style={{ marginLeft: 16, color: C.amber, fontWeight: 600 }}>Average score: {avgScore()}/5</span>
        )}
      </div>
      {MONITORING_AREAS.map(ma => (
        <Card key={ma.area} style={{ marginBottom: 12, padding: "14px 18px" }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: C.blue, marginBottom: 10 }}>{ma.area}</div>
          {ma.questions.map(q => (
            <div key={q} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{ fontSize: 13, color: C.text, flex: 1, paddingRight: 16 }}>{q}</div>
              <ScoreInput value={form.scores[q]} onChange={v => setScore(q, v)} />
            </div>
          ))}
        </Card>
      ))}

      <SectionTitle>Section 4 — Key Findings & Actions</SectionTitle>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr>
              {["Performance Area", "Key Issue", "Recommended Action", "Responsible", "Timeline", "Review Date"].map(h => (
                <th key={h} style={thS}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {form.findings.map((f, i) => (
              <tr key={i}>
                <td style={{ ...tdS, color: C.muted, fontSize: 12, minWidth: 140 }}>{f.area}</td>
                {["issue", "action", "responsible", "timeline", "reviewDate"].map(k => (
                  <td key={k} style={{ ...tdS, minWidth: 120 }}>
                    <Input value={f[k]} onChange={v => setFinding(i, k, v)} placeholder="..." />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionTitle>Section 5 — Contact Information</SectionTitle>
      <Row>
        <Field label="Contact Name"><Input value={form.contactName} onChange={v => set("contactName", v)} placeholder="Name" /></Field>
        <Field label="Title"><Input value={form.contactTitle} onChange={v => set("contactTitle", v)} placeholder="Title / Role" /></Field>
        <Field label="Phone"><Input value={form.contactPhone} onChange={v => set("contactPhone", v)} placeholder="+256..." /></Field>
      </Row>

      <div style={{ marginTop: 24 }}>
        <Btn onClick={handleSubmit}>Submit Monitoring Report</Btn>
      </div>
    </div>
  );
}

// ── MEL DASHBOARD ─────────────────────────────────────────────────────────
function ProgressBar({ value, target, color = C.green }) {
  const p = pct(value, target);
  const barColor = p >= 80 ? C.green : p >= 50 ? C.amber : C.red;
  return (
    <div style={{ marginTop: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: C.muted, marginBottom: 3 }}>
        <span style={{ color: C.text, fontWeight: 600 }}>{value.toLocaleString()}</span>
        <span>Target: {target?.toLocaleString() ?? "—"} <span style={{ color: barColor, fontWeight: 700 }}>{p}%</span></span>
      </div>
      <div style={{ height: 6, background: C.border, borderRadius: 3, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${p}%`, background: barColor, borderRadius: 3, transition: "width 0.4s" }} />
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, color = C.blue }) {
  return (
    <Card>
      <div style={{ fontSize: 11, color: C.muted, fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 32, fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>{sub}</div>}
    </Card>
  );
}

function Dashboard({ submissions }) {
  // Compute current values from submissions
  const totals = {};
  INDICATORS.forEach(ind => { totals[ind.id] = 0; });

  submissions.forEach(s => {
    const ages = ["Below 15", "15-30", "31+"];
    const totalPeople = s.participants
      ? ["male", "female"].reduce((sum, r) =>
          sum + ages.reduce((ss, a) => ss + (parseInt(s.participants[r]?.[a]) || 0), 0), 0)
      : 0;
    const totalDisab = s.participants
      ? ["maleDisab", "femaleDisab"].reduce((sum, r) =>
          sum + ages.reduce((ss, a) => ss + (parseInt(s.participants[r]?.[a]) || 0), 0), 0)
      : 0;

    if (s.type === "peerMentor") {
      totals["1.1.2"] += totalPeople;
      totals["1.3.1"] += totalPeople;
      totals["1.2.1"] += totalPeople;
    }
    if (s.type === "activityReport") {
      // Map to indicator based on relatedIndicator field
      if (s.relatedIndicator) {
        const code = s.relatedIndicator.split("—")[0].trim();
        const ind = INDICATORS.find(i => i.code === code);
        if (ind) {
          totals[ind.id] += totalPeople || 1;
        }
      }
      totals["1.1.1"] += totalPeople;
    }
    if (s.type === "serviceDelivery") {
      totals["2.2.1"] += 1;
    }
  });

  const year = currentYear();
  const reportingSchedule = [
    { type: "Activity Report", due: "7 days after activity", responsible: "Project Officer", freq: "Per activity" },
    { type: "Monthly Progress Update", due: "30th of every month", responsible: "Project Officer", freq: "Monthly" },
    { type: "Quarterly Report", due: "31 Mar / 30 Jun / 30 Sep / 31 Dec", responsible: "Project Coordinator", freq: "Quarterly" },
    { type: "Bi-Annual Donor Report", due: "30 Jun / 30 Dec", responsible: "Project Coordinator", freq: "Bi-annually" },
    { type: "Final Evaluation Report", due: "End of project (Dec 2027)", responsible: "Project Coordinator", freq: "Once" },
  ];

  const peerMentorCount = submissions.filter(s => s.type === "peerMentor").length;
  const activityCount = submissions.filter(s => s.type === "activityReport").length;
  const serviceMonCount = submissions.filter(s => s.type === "serviceDelivery").length;

  const outcomeInds = INDICATORS.filter(i => i.type === "Outcome" || i.type === "Impact");
  const outputInds = INDICATORS.filter(i => i.type === "Output");

  const thS = { padding: "8px 12px", fontSize: 11, color: C.muted, textAlign: "left", borderBottom: `1px solid ${C.border}`, fontFamily: "'JetBrains Mono', monospace" };
  const tdS = { padding: "8px 12px", borderBottom: `1px solid ${C.border}`, fontSize: 13, color: C.text };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0, color: C.text }}>MEL Dashboard</h2>
        <p style={{ margin: "4px 0 0", color: C.muted, fontSize: 13 }}>
          YIGA Project · Karamoja Region · {year === 2025 ? "Year 1" : year === 2026 ? "Year 2" : "Year 3"} ({year})
        </p>
      </div>

      {/* Summary stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Submissions" value={submissions.length} sub="Total reports logged" color={C.blue} />
        <StatCard label="Peer Mentor" value={peerMentorCount} sub="Sessions recorded" color={C.purple} />
        <StatCard label="Activity Reports" value={activityCount} sub="Activities reported" color={C.amber} />
        <StatCard label="Monitoring Visits" value={serviceMonCount} sub="Service delivery checks" color={C.green} />
      </div>

      {/* Goal & Outcome indicators */}
      <SectionTitle>Outcome & Impact Indicators</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
        {outcomeInds.map(ind => {
          const val = totals[ind.id];
          const yearTarget = getYearTarget(ind);
          const tag = TAG_COLORS[ind.type];
          return (
            <Card key={ind.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                <div style={{ fontSize: 12, fontFamily: "'JetBrains Mono', monospace", color: C.muted }}>{ind.code}</div>
                <span style={{ fontSize: 10, background: tag.bg, color: tag.text, borderRadius: 4, padding: "2px 7px", fontWeight: 600 }}>{ind.type}</span>
              </div>
              <div style={{ fontSize: 13, color: C.text, marginBottom: 8, lineHeight: 1.4 }}>{ind.label}</div>
              <div style={{ fontSize: 11, color: C.muted, marginBottom: 4 }}>
                Baseline: {ind.baseline}{ind.unit === "%" ? "%" : ""} · Overall target: {ind.overallTarget}{ind.unit === "%" ? "%" : ""}
              </div>
              {yearTarget !== null && yearTarget !== undefined && yearTarget > 0 && (
                <ProgressBar value={val} target={yearTarget} />
              )}
              {(yearTarget === null || yearTarget === 0) && (
                <div style={{ fontSize: 11, color: C.muted, fontStyle: "italic" }}>No {year} target — tracked at endline</div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Output indicators */}
      <SectionTitle>Output Indicators — {year} Progress</SectionTitle>
      <Card style={{ padding: 0, overflow: "hidden", marginBottom: 24 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={thS}>Code</th>
              <th style={thS}>Indicator</th>
              <th style={{ ...thS, textAlign: "center" }}>{year} Target</th>
              <th style={{ ...thS, textAlign: "center" }}>Current</th>
              <th style={{ ...thS, textAlign: "center" }}>Overall Target</th>
              <th style={{ ...thS, width: 160 }}>Progress</th>
            </tr>
          </thead>
          <tbody>
            {outputInds.map(ind => {
              const val = totals[ind.id];
              const yt = getYearTarget(ind);
              const p = yt ? pct(val, yt) : 0;
              const pc = p >= 80 ? C.green : p >= 50 ? C.amber : p > 0 ? C.red : C.muted;
              return (
                <tr key={ind.id}>
                  <td style={{ ...tdS, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: C.blue }}>{ind.code}</td>
                  <td style={{ ...tdS, fontSize: 12 }}>{ind.label}</td>
                  <td style={{ ...tdS, textAlign: "center", color: C.muted }}>{yt?.toLocaleString() ?? "—"}</td>
                  <td style={{ ...tdS, textAlign: "center", color: C.text, fontWeight: 600 }}>{val.toLocaleString()}</td>
                  <td style={{ ...tdS, textAlign: "center", color: C.muted, fontSize: 12 }}>{ind.overallTarget.toLocaleString()}</td>
                  <td style={tdS}>
                    {yt ? (
                      <div>
                        <div style={{ height: 5, background: C.border, borderRadius: 3, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${p}%`, background: pc, borderRadius: 3 }} />
                        </div>
                        <div style={{ fontSize: 10, color: pc, textAlign: "right", marginTop: 2 }}>{p}%</div>
                      </div>
                    ) : <span style={{ fontSize: 11, color: C.muted }}>No {year} target</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      {/* Reporting schedule */}
      <SectionTitle>Reporting Schedule</SectionTitle>
      <Card style={{ padding: 0, overflow: "hidden", marginBottom: 24 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Report Type", "Due Date", "Responsible", "Frequency"].map(h => <th key={h} style={thS}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {reportingSchedule.map(r => (
              <tr key={r.type}>
                <td style={{ ...tdS, fontWeight: 500 }}>{r.type}</td>
                <td style={{ ...tdS, color: C.muted }}>{r.due}</td>
                <td style={{ ...tdS, color: C.muted }}>{r.responsible}</td>
                <td style={tdS}>
                  <span style={{
                    fontSize: 11, borderRadius: 4, padding: "2px 8px",
                    background: r.freq === "Quarterly" ? C.blueDim : r.freq === "Monthly" ? C.greenDim : C.amberDim,
                    color: r.freq === "Quarterly" ? C.blue : r.freq === "Monthly" ? C.green : C.amber,
                    fontWeight: 600,
                  }}>{r.freq}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Recent submissions */}
      {submissions.length > 0 && (
        <>
          <SectionTitle>Recent Submissions</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {[...submissions].reverse().slice(0, 5).map((s, i) => (
              <Card key={i} style={{ padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.text }}>
                    {s.type === "peerMentor" ? "Peer Mentor Report" : s.type === "activityReport" ? "Activity Report" : "Service Delivery Monitoring"}
                    {s.activityTitle && ` — ${s.activityTitle}`}
                    {s.mentorName && ` — ${s.mentorName}`}
                  </div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>
                    {s.district && `${s.district} · `}{new Date(s.timestamp).toLocaleDateString()}
                  </div>
                </div>
                <span style={{
                  fontSize: 11, borderRadius: 4, padding: "3px 10px", fontWeight: 600,
                  background: s.type === "peerMentor" ? C.purpleDim : s.type === "activityReport" ? C.amberDim : C.greenDim,
                  color: s.type === "peerMentor" ? C.purple : s.type === "activityReport" ? C.amber : C.green,
                }}>
                  {s.type === "peerMentor" ? "Peer Mentor" : s.type === "activityReport" ? "Activity" : "Monitoring"}
                </span>
              </Card>
            ))}
          </div>
        </>
      )}

      {submissions.length === 0 && (
        <Card style={{ textAlign: "center", padding: 32, color: C.muted }}>
          <div style={{ fontSize: 24, marginBottom: 8 }}>📊</div>
          <div>No data yet. Submit peer mentor reports, activity reports, or service delivery monitoring visits to populate indicators.</div>
        </Card>
      )}
    </div>
  );
}

// ── MAIN APP ───────────────────────────────────────────────────────────────
const TABS = [
  { id: "dashboard", label: "MEL Dashboard", icon: "📊" },
  { id: "peerMentor", label: "Peer Mentor", icon: "👥" },
  { id: "activity", label: "Activity Report", icon: "📋" },
  { id: "serviceDelivery", label: "Service Delivery", icon: "🏥" },
];

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [submissions, setSubmissions] = useState([]);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load from storage on mount
  useEffect(() => {
    (async () => {
      try {
        const result = await window.storage.get("yiga_submissions");
        if (result?.value) setSubmissions(JSON.parse(result.value));
      } catch (_) {}
      setLoading(false);
    })();
  }, []);

  const handleSubmit = async (data) => {
    const updated = [...submissions, data];
    setSubmissions(updated);
    try {
      await window.storage.set("yiga_submissions", JSON.stringify(updated));
    } catch (_) {}
    setToast("Report submitted successfully");
    setTab("dashboard");
  };

  if (loading) {
    return (
      <div style={{ background: C.bg, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontFamily: "inherit" }}>
        Loading...
      </div>
    );
  }

  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: "'DM Sans', system-ui, sans-serif", color: C.text }}>
      {/* Google fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap');
        * { box-sizing: border-box; }
        input[type=number]::-webkit-outer-spin-button, input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
        input, select, textarea { font-family: inherit; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #0D1117; } ::-webkit-scrollbar-thumb { background: #30363D; border-radius: 3px; }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: `1px solid ${C.border}`, padding: "0 24px", background: C.surface, position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", gap: 0 }}>
          <div style={{ padding: "14px 0", marginRight: 32 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: C.text, letterSpacing: "-0.02em" }}>YIGA</div>
            <div style={{ fontSize: 10, color: C.muted, letterSpacing: "0.06em", fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase" }}>MEAL System</div>
          </div>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                background: "none", border: "none", cursor: "pointer",
                padding: "14px 16px", fontSize: 13, fontWeight: 500,
                color: tab === t.id ? C.text : C.muted,
                borderBottom: tab === t.id ? `2px solid ${C.blue}` : "2px solid transparent",
                transition: "color 0.15s", fontFamily: "inherit",
                display: "flex", alignItems: "center", gap: 6,
              }}
            >
              <span style={{ fontSize: 14 }}>{t.icon}</span>
              {t.label}
            </button>
          ))}
          <div style={{ marginLeft: "auto", fontSize: 11, color: C.muted, fontFamily: "'JetBrains Mono', monospace" }}>
            Karamoja · 9 Districts · 2025–2027
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px" }}>
        {tab === "dashboard" && <Dashboard submissions={submissions} />}
        {tab === "peerMentor" && <PeerMentorForm onSubmit={handleSubmit} />}
        {tab === "activity" && <ActivityReportForm onSubmit={handleSubmit} />}
        {tab === "serviceDelivery" && <ServiceDeliveryForm onSubmit={handleSubmit} />}
      </div>

      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
