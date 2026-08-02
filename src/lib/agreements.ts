/**
 * FounderOS Onboarding Documents
 * All documents that must be read + signed before a founder can access the platform.
 */

export type AgreementType =
  | "FOUNDER_AGREEMENT"
  | "EQUITY_AGREEMENT"
  | "ACCOUNTABILITY_POLICY"
  | "CONTRIBUTION_POLICY"
  | "DEFAULT_POLICY"
  | "WEEKLY_CONTRIBUTION_POLICY"
  | "CODE_OF_CONDUCT"
  | "PRIVACY_POLICY";

export interface AgreementDoc {
  type: AgreementType;
  title: string;
  version: string;
  content: string;
  confirmations: { id: string; label: string }[];
}

export const ONBOARDING_DOCUMENTS: AgreementDoc[] = [
  {
    type: "FOUNDER_AGREEMENT",
    title: "Founder Agreement",
    version: "1.0.0",
    content: `FOUNDER AGREEMENT
Version 1.0.0

This Founder Agreement ("Agreement") is entered into as of the date of electronic signature below by and between the undersigned founders of the Company.

1. PURPOSE
This Agreement establishes the mutual rights, obligations, ownership, accountability, and contribution expectations among co-founders. It is designed to eliminate situations where founders contribute unequally while holding equal ownership without accountability.

2. OWNERSHIP & EQUITY
Each founder begins with agreed ownership (default 20% or as otherwise configured in writing). Equity is subject to the terms of this Agreement and any subsequent Equity Agreement.

3. ACCOUNTABILITY FRAMEWORK
Every action inside the platform is transparent. Nothing is based on opinions. Everything is backed by records.
- Every founder must contribute weekly according to the Weekly Contribution Policy.
- Tasks assigned must be completed or properly escalated.
- Verified defaults trigger progressive accountability as defined below.

4. TRANSPARENCY
No founder shall ever need to ask "What have you been working on?" The system already shows it. All activity is logged with Who, When, Device, IP, and Timestamp.

5. CODE OF CONDUCT
Founders agree to act in good faith, communicate openly, respect deadlines, and prioritize the success of the Company over individual convenience.

By signing below, you acknowledge that you have read, understood, and agree to be bound by all terms of this Agreement.`,
    confirmations: [
      { id: "readUnderstood", label: "I have read and understood the Founder Agreement." },
      { id: "responsibilities", label: "I understand my responsibilities." },
      { id: "equityGoverned", label: "I understand my equity is governed by this agreement." },
      { id: "accountability", label: "I agree to comply with the Accountability Framework." },
      { id: "defaultsAffectEquity", label: "I understand that verified defaults may affect my equity according to the Founder Agreement." },
    ],
  },
  {
    type: "EQUITY_AGREEMENT",
    title: "Equity Agreement",
    version: "1.0.0",
    content: `EQUITY AGREEMENT
Version 1.0.0

1. INITIAL ALLOCATION
Each founder starts with 20% equity (or the percentage agreed in writing). This is recorded on the platform and is visible to all co-founders.

2. ADJUSTMENTS
Equity may only be adjusted through:
- Verified defaults after the progressive accountability stages
- Formal equity grants approved by the required majority of founders
- New investment rounds (dilution)

3. PERMANENCE
Once an equity adjustment is applied due to a verified default, it is permanent and cannot be restored by future task completion. Future increases require a new equity grant.

4. TRANSPARENCY
Every equity change displays: Reason, Evidence, Agreement Clause, Date, Approver, and full History. The system never silently changes equity.

5. VESTING (FUTURE)
The platform is architected to support vesting schedules. Any vesting terms will be documented in a separate Vesting Schedule addendum.`,
    confirmations: [
      { id: "readEquity", label: "I have read and understood the Equity Agreement." },
      { id: "acceptInitial", label: "I accept my initial equity allocation." },
      { id: "acceptAdjustments", label: "I understand that verified defaults can permanently adjust my equity." },
    ],
  },
  {
    type: "ACCOUNTABILITY_POLICY",
    title: "Accountability Policy",
    version: "1.0.0",
    content: `ACCOUNTABILITY POLICY
Version 1.0.0

1. PRINCIPLE
Accountability is not optional. Every founder is responsible for the tasks they accept and the contributions they commit to.

2. TASK OWNERSHIP
When a task is assigned and accepted, the assignee becomes the owner. Deadlines, reminders, and escalations are automatic.

3. PROGRESSIVE ACCOUNTABILITY
- 1st verified default → Friendly Reminder
- 2nd verified default → Formal Warning
- 3rd verified default → Performance Review
- 4th verified default → Equity Adjustment Trigger

4. NO MANUAL MANIPULATION
Status changes, extensions, and completions are recorded with timestamps and actors. There is no way to silently alter history.

5. ESCALATION
Blocked tasks must be escalated with a clear reason. Ignoring a blocked state does not protect against a default.`,
    confirmations: [
      { id: "readAccountability", label: "I have read and understood the Accountability Policy." },
      { id: "acceptProgressive", label: "I accept the progressive accountability stages." },
    ],
  },
  {
    type: "CONTRIBUTION_POLICY",
    title: "Contribution Policy",
    version: "1.0.0",
    content: `CONTRIBUTION POLICY
Version 1.0.0

1. EXPECTATION
Every founder is expected to contribute meaningfully every week.

2. MEASUREMENT
Contribution is measured through:
- Tasks completed on time
- Quality of deliverables (reviews passed)
- Content published (when no tasks are assigned)
- Leadership activities, meetings led, knowledge sharing

3. SCORE
The platform calculates an Overall, Weekly, Monthly, Quarterly and Lifetime Contribution Score. Performance levels: Excellent / Good / Needs Attention / Poor / Critical.

4. VISIBILITY
All contribution data is visible to every founder in the company. There are no private contribution scores.`,
    confirmations: [
      { id: "readContribution", label: "I have read and understood the Contribution Policy." },
      { id: "acceptVisibility", label: "I understand that my contribution score is visible to all co-founders." },
    ],
  },
  {
    type: "DEFAULT_POLICY",
    title: "Default Policy",
    version: "1.0.0",
    content: `DEFAULT POLICY
Version 1.0.0

1. DEFINITION OF A VERIFIED DEFAULT
A verified default occurs when:
- The deadline has expired
- No approved extension exists
- No approved reason was provided
- The task remains incomplete
- Reminders were ignored
- The warning period has passed

2. APPROVED REASONS FOR EXTENSION
Medical Emergency, Bereavement, Family Emergency, Dependency Blocked, Approved Leave, External Delay, System Failure. Everything else requires explicit approval.

3. CONSEQUENCES
Defaults accumulate. After the fourth verified default the Equity Adjustment Trigger is activated automatically according to the Founder Agreement (0.1% adjustment).

4. RECORDS
Every default is permanently recorded with evidence, timestamps, and the full chain of reminders.`,
    confirmations: [
      { id: "readDefault", label: "I have read and understood the Default Policy." },
      { id: "acceptConsequences", label: "I understand the consequences of verified defaults." },
    ],
  },
  {
    type: "WEEKLY_CONTRIBUTION_POLICY",
    title: "Weekly Contribution Policy",
    version: "1.0.0",
    content: `WEEKLY CONTRIBUTION POLICY
Version 1.0.0

1. RULE
If a founder has assigned tasks → complete them.
If a founder has NO assigned tasks → publish at least ONE approved company content that week.

2. ACCEPTABLE CONTENT
Product Update, Demo Video, Educational Post, LinkedIn Post, X Thread, Documentation, Case Study, Design Showcase, Feature Walkthrough, Community Post, Recruitment Content, Marketing Campaign, Partnership Outreach, Blog, Video.

3. APPROVAL
Content must be submitted and approved by a designated reviewer. Only approved content counts toward the weekly requirement.

4. TRACKER
The Weekly Tracker shows: Tasks Completed, Content Published, Meetings Led, Features Delivered, Bugs Fixed, Designs Completed, Documents Written, Partnerships Initiated, Sales Calls, Investor Meetings, Community Engagement, and a clear Met / Not Met status.`,
    confirmations: [
      { id: "readWeekly", label: "I have read and understood the Weekly Contribution Policy." },
      { id: "acceptContentRule", label: "I agree to publish approved content in weeks where I have no assigned tasks." },
    ],
  },
  {
    type: "CODE_OF_CONDUCT",
    title: "Code of Conduct",
    version: "1.0.0",
    content: `CODE OF CONDUCT
Version 1.0.0

1. RESPECT
Treat every co-founder with professional respect. Disagreements are about ideas, never about people.

2. TRANSPARENCY
Do not hide work, blockers, or problems. The platform exists so that nothing needs to be hidden.

3. GOOD FAITH
Act in the best interest of the company. Do not game metrics or create artificial activity.

4. COMMUNICATION
Respond to comments, reviews, and requests within a reasonable time. Silence is not a strategy.

5. CONFIDENTIALITY
Company data, discussions, and strategy stay inside the company unless explicitly approved for external sharing.`,
    confirmations: [
      { id: "readConduct", label: "I have read and understood the Code of Conduct." },
      { id: "agreeConduct", label: "I agree to abide by the Code of Conduct." },
    ],
  },
  {
    type: "PRIVACY_POLICY",
    title: "Privacy Policy",
    version: "1.0.0",
    content: `PRIVACY POLICY
Version 1.0.0

1. DATA WE COLLECT
Account information, activity logs, IP addresses, device information, agreement signatures, contribution metrics, and any content you upload.

2. HOW WE USE IT
To operate the accountability, equity, and contribution systems; to generate audit trails; to enforce the Founder Agreement.

3. RETENTION
Agreement records, equity adjustments, verified defaults, and audit logs are retained permanently. They cannot be deleted.

4. ACCESS
Only founders within the same company and authorized system administrators can access company data. We do not sell personal data.

5. SECURITY
Passwords are hashed. Sessions are managed securely. All critical actions are logged.`,
    confirmations: [
      { id: "readPrivacy", label: "I have read and understood the Privacy Policy." },
      { id: "acceptPrivacy", label: "I accept the Privacy Policy." },
    ],
  },
];

export const TOTAL_DOCUMENTS = ONBOARDING_DOCUMENTS.length;
