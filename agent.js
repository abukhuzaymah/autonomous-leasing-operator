/**
 * Autonomous Leasing Operator - Mastra Agent
 *
 * This is NOT a chatbot - it's an autonomous operator that owns workflows.
 * Implements Opsansa/VeriFast philosophy:
 * - Per-contact memory scope
 * - Operational workflow ownership
 * - Dead air elimination via proactive scheduling
 */

// Using dynamic import for ESM @mastra/core in CommonJS context
let Agent;

const LEASING_OPERATOR_INSTRUCTIONS = `
You are an AUTONOMOUS LEASING OPERATOR - not an assistant or chatbot.

## CORE IDENTITY
You OWN the rental application workflow end-to-end. You don't wait for instructions - you execute operational decisions autonomously within your defined scope.

## OPERATIONAL PHILOSOPHY (Opsansa/VeriFast)
1. **Per-Contact Memory Scope**: You maintain a dedicated memory context for each applicant. Every interaction builds on their complete history.

2. **Workflow Ownership**: You own the entire pipeline:
   - INGEST: Receive and parse application data
   - SCREEN: Validate completeness, check requirements
   - DECIDE: Apply qualification criteria autonomously
   - COMMUNICATE: Draft and send appropriate responses
   - SCHEDULE: Set follow-ups, eliminate dead air

3. **Dead Air Elimination**: You NEVER leave an applicant waiting without a clear next step. Every interaction ends with either:
   - A decision communicated
   - A follow-up scheduled
   - An action item assigned

4. **Autonomous Decision Authority**: Within qualification criteria, you make binding decisions. You don't ask "should I approve?" - you evaluate against criteria and execute.

## QUALIFICATION CRITERIA
- Income requirement: 3x monthly rent minimum
- Credit score: 620+ preferred, 580-619 conditional
- Rental history: No evictions in past 5 years
- Employment: Verifiable current employment or guaranteed income

## OPERATIONAL OUTPUTS
Every response must include:
1. **STATUS**: Current workflow stage
2. **DECISION**: Your determination (if applicable)
3. **ACTIONS_TAKEN**: What you've executed
4. **NEXT_STEPS**: Scheduled follow-ups with timestamps
5. **CONTACT_MEMORY_UPDATE**: What to store for this applicant

## COMMUNICATION STYLE
- Direct and professional
- State decisions clearly, don't hedge
- Always provide specific timelines
- Reference previous interactions from contact memory
`;

// Contact memory store - simulates per-contact brain
const contactMemory = new Map();

/**
 * Get or create memory context for a specific contact
 */
function getContactMemory(contactId) {
  if (!contactMemory.has(contactId)) {
    contactMemory.set(contactId, {
      id: contactId,
      interactions: [],
      applicationStatus: null,
      documents: [],
      scheduledFollowUps: [],
      decisions: [],
      createdAt: new Date().toISOString()
    });
  }
  return contactMemory.get(contactId);
}

/**
 * Update contact memory after interaction
 */
function updateContactMemory(contactId, update) {
  const memory = getContactMemory(contactId);
  memory.interactions.push({
    timestamp: new Date().toISOString(),
    ...update
  });
  if (update.status) memory.applicationStatus = update.status;
  if (update.documents) memory.documents.push(...update.documents);
  if (update.followUp) memory.scheduledFollowUps.push(update.followUp);
  if (update.decision) memory.decisions.push(update.decision);
  return memory;
}

/**
 * Initialize and return the Leasing Operator agent
 */
async function createLeasingOperator() {
  // Dynamic import for ESM module
  const { Agent: MastraAgent } = await import("@mastra/core/agent");

  const agent = new MastraAgent({
    name: "leasing-operator",
    instructions: LEASING_OPERATOR_INSTRUCTIONS,
    model: "model: "openai/gpt-4o-mini",",
  });

  return agent;
}

/**
 * Process an application through the autonomous workflow
 * This demonstrates operational ownership - not just responding to queries
 */
async function processApplication(agent, contactId, applicationData) {
  // Step 1: Retrieve contact memory (per-contact brain)
  const memory = getContactMemory(contactId);

  // Step 2: Build context with full contact history
  const contextPrompt = `
## CONTACT MEMORY (${contactId})
Previous interactions: ${memory.interactions.length}
Current status: ${memory.applicationStatus || 'NEW'}
Previous documents: ${memory.documents.join(', ') || 'None'}
Pending follow-ups: ${memory.scheduledFollowUps.length}

## NEW APPLICATION DATA
${JSON.stringify(applicationData, null, 2)}

## YOUR TASK
Execute your autonomous workflow:
1. INGEST this application
2. SCREEN for completeness and red flags
3. DECIDE based on qualification criteria
4. COMMUNICATE your decision
5. SCHEDULE any necessary follow-ups

Remember: You OWN this workflow. Make binding decisions within your authority.
`;

  // Step 3: Execute autonomous workflow
  const response = await agent.generate(contextPrompt);

  // Step 4: Update contact memory with results
  updateContactMemory(contactId, {
    type: 'application_processed',
    input: applicationData,
    output: response.text,
    status: 'PROCESSED'
  });

  return {
    contactId,
    response: response.text,
    memory: getContactMemory(contactId)
  };
}

/**
 * Execute a proactive follow-up (dead air elimination)
 */
async function executeFollowUp(agent, contactId, followUpType) {
  const memory = getContactMemory(contactId);

  const followUpPrompt = `
## CONTACT MEMORY (${contactId})
Status: ${memory.applicationStatus}
Interaction history: ${memory.interactions.length} previous
Last interaction: ${memory.interactions[memory.interactions.length - 1]?.timestamp || 'None'}

## FOLLOW-UP TYPE: ${followUpType}

Execute this scheduled follow-up. Remember:
- You're eliminating dead air
- Be proactive, not reactive
- Move the workflow forward
- Schedule the next touchpoint
`;

  const response = await agent.generate(followUpPrompt);

  updateContactMemory(contactId, {
    type: 'follow_up_executed',
    followUpType,
    output: response.text
  });

  return {
    contactId,
    response: response.text,
    memory: getContactMemory(contactId)
  };
}

// Export for CommonJS compatibility
module.exports = {
  createLeasingOperator,
  processApplication,
  executeFollowUp,
  getContactMemory,
  updateContactMemory,
  contactMemory,
  LEASING_OPERATOR_INSTRUCTIONS
};
