# Autonomous Leasing Operator

A Mastra.ai-powered autonomous operator for rental application processing, built on Opsansa/VeriFast principles.

## Philosophy: Operator, Not Chatbot

This is **infrastructure for autonomous operations**, not conversational AI.

| Chatbot | Autonomous Operator |
|---------|---------------------|
| Waits for user input | Owns workflow end-to-end |
| Responds to questions | Makes operational decisions |
| Stateless conversations | Per-contact memory persistence |
| User drives the process | Operator drives with scheduled actions |
| "How can I help?" | "Here's what I've done and what's next" |

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    LEASING OPERATOR                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────┐    ┌──────────────────────────────────┐  │
│  │  Contact Memory  │    │     Mastra Agent Core            │  │
│  │  (Per-Contact)   │◄──►│  - Claude 3.5 Sonnet            │  │
│  │                  │    │  - Autonomous Instructions       │  │
│  │  • History       │    │  - Decision Authority            │  │
│  │  • Status        │    └──────────────────────────────────┘  │
│  │  • Documents     │                    │                      │
│  │  • Follow-ups    │                    ▼                      │
│  │  • Decisions     │    ┌──────────────────────────────────┐  │
│  └──────────────────┘    │     Workflow Engine              │  │
│                          │                                   │  │
│                          │  INGEST → SCREEN → DECIDE →      │  │
│                          │  COMMUNICATE → SCHEDULE          │  │
│                          └──────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Per-Contact Memory Schema

Each contact has a dedicated "brain" that persists across all interactions:

```javascript
{
  id: "CONTACT-001-SMITH",
  interactions: [
    {
      timestamp: "2025-01-13T10:00:00Z",
      type: "application_processed",
      input: { /* application data */ },
      output: "STATUS: APPROVED...",
      status: "PROCESSED"
    }
  ],
  applicationStatus: "APPROVED" | "CONDITIONAL" | "DENIED" | "PENDING",
  documents: ["pay_stubs", "id", "employment_letter"],
  scheduledFollowUps: [
    {
      type: "DOCUMENT_REMINDER",
      scheduledFor: "2025-01-15T09:00:00Z"
    }
  ],
  decisions: [
    {
      type: "APPROVAL",
      timestamp: "2025-01-13T10:00:00Z",
      criteria: "Income 3.8x rent, credit 745"
    }
  ],
  createdAt: "2025-01-13T09:55:00Z"
}
```

## 7-Step Autonomous Workflow

### 1. RECEIVE
Inbound application arrives via any channel (web form, email, API).

### 2. INGEST
Parse and normalize application data into structured format.

### 3. SCREEN
Validate completeness against requirements:
- Required documents present?
- All fields populated?
- Contact information valid?

### 4. EVALUATE
Apply qualification criteria autonomously:
- Income ≥ 3x monthly rent
- Credit score ≥ 620 (580-619 conditional)
- No evictions in 5 years
- Verifiable employment

### 5. DECIDE
Make binding determination within authority:
- **APPROVED**: Meets all criteria
- **CONDITIONAL**: Meets with stipulations (co-signer, extra deposit)
- **DENIED**: Does not meet minimum criteria
- **PENDING**: Requires additional information

### 6. COMMUNICATE
Generate and dispatch appropriate response:
- Decision notification
- Document requests
- Next steps with specific timelines

### 7. SCHEDULE
Eliminate dead air with proactive follow-ups:
- Document reminder (if pending)
- Lease signing coordination (if approved)
- Application expiration warning
- Status check-ins

## Opsansa Alignment

This implementation directly addresses Opsansa's core principles:

### "A specific brain for each user"
The `contactMemory` Map provides isolated, persistent memory per contact. Every interaction references and updates this dedicated context.

### "Operational work: updates systems, cross-channel communication, scheduled tasks"
The workflow doesn't just respond—it:
- Updates application status in memory
- Generates cross-channel communications
- Schedules follow-up actions autonomously

### "Eliminates dead air through proactive follow-ups"
The `executeFollowUp()` function and scheduled follow-up tracking ensure no application sits idle. The operator proactively moves workflows forward.

### "Infrastructure for autonomous operations"
This is a pipeline, not a conversation. The operator owns the workflow from intake to decision, requiring minimal human intervention.

## Usage

### Prerequisites
```bash
npm install @mastra/core
export ANTHROPIC_API_KEY=your_key_here
```

### Run Demo
```bash
node test.js
```

### Integrate in Application
```javascript
const {
  createLeasingOperator,
  processApplication,
  executeFollowUp
} = require('./agent.js');

// Initialize operator
const operator = await createLeasingOperator();

// Process new application
const result = await processApplication(
  operator,
  "CONTACT-001",
  applicationData
);

// Execute scheduled follow-up
const followUp = await executeFollowUp(
  operator,
  "CONTACT-001",
  "DOCUMENT_REMINDER"
);
```

## Why This Matters for Opsansa

Traditional leasing software requires humans to:
- Monitor application queues
- Make qualification decisions
- Send follow-up reminders
- Track document status

This autonomous operator **eliminates that operational overhead**. It's not augmenting a human workflow—it's **replacing repetitive operational decisions** with deterministic, auditable automation.

The per-contact memory ensures continuity across any touchpoint. Whether an applicant calls, emails, or submits online, the operator has full context and continues the workflow seamlessly.

## File Structure

```
leasing-operator/
├── agent.js      # Mastra agent + memory + workflow functions
├── test.js       # Demonstration script with sample applications
├── README.md     # This documentation
└── package.json  # Dependencies (create if needed)
```

## Extending

### Add Tools
```javascript
const agent = new MastraAgent({
  name: "leasing-operator",
  instructions: LEASING_OPERATOR_INSTRUCTIONS,
  model: "anthropic/claude-3-5-sonnet-20241022",
  tools: {
    sendEmail: emailTool,
    checkCredit: creditCheckTool,
    scheduleViewing: calendarTool
  }
});
```

### Add Structured Output
```javascript
const response = await agent.generate(prompt, {
  structuredOutput: {
    schema: z.object({
      status: z.enum(['APPROVED', 'CONDITIONAL', 'DENIED', 'PENDING']),
      decision: z.string(),
      nextSteps: z.array(z.string()),
      followUpDate: z.string().optional()
    })
  }
});
```

---

Built with [Mastra.ai](https://mastra.ai) | Designed for [Opsansa/VeriFast](https://opsansa.com)
