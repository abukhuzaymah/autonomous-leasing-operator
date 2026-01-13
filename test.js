/**
 * Autonomous Leasing Operator - Test Script
 *
 * Demonstrates:
 * - Multi-step autonomous workflow
 * - Per-contact memory persistence
 * - Operational decision-making
 * - Dead air elimination
 */

const {
  createLeasingOperator,
  processApplication,
  executeFollowUp,
  getContactMemory
} = require('./agent.js');

// Sample rental applications for testing
const SAMPLE_APPLICATIONS = {
  qualified: {
    applicantName: "Sarah Chen",
    email: "sarah.chen@email.com",
    phone: "555-0101",
    monthlyIncome: 8500,
    requestedUnit: "Unit 4B - 2BR/2BA",
    monthlyRent: 2200,
    creditScore: 745,
    employmentStatus: "Full-time Software Engineer at TechCorp",
    employmentVerifiable: true,
    rentalHistory: {
      previousLandlord: "Sunset Apartments",
      yearsAtAddress: 3,
      evictionHistory: false,
      landlordReference: "Excellent tenant, always paid on time"
    },
    moveInDate: "2025-02-01",
    documents: ["pay_stubs", "id", "employment_letter"]
  },

  conditional: {
    applicantName: "Marcus Johnson",
    email: "m.johnson@email.com",
    phone: "555-0202",
    monthlyIncome: 5800,
    requestedUnit: "Unit 2A - 1BR/1BA",
    monthlyRent: 1800,
    creditScore: 595,
    employmentStatus: "Contractor - Freelance Design",
    employmentVerifiable: true,
    rentalHistory: {
      previousLandlord: "Oak Street Properties",
      yearsAtAddress: 2,
      evictionHistory: false,
      landlordReference: "Good tenant, occasional late payment"
    },
    moveInDate: "2025-02-15",
    documents: ["tax_returns", "id", "bank_statements"]
  },

  incomplete: {
    applicantName: "Alex Rivera",
    email: "alex.r@email.com",
    phone: "555-0303",
    monthlyIncome: null,
    requestedUnit: "Unit 1C - Studio",
    monthlyRent: 1200,
    creditScore: null,
    employmentStatus: "Starting new job next month",
    employmentVerifiable: false,
    rentalHistory: {
      previousLandlord: null,
      yearsAtAddress: 0,
      evictionHistory: null,
      landlordReference: null
    },
    moveInDate: "2025-03-01",
    documents: ["id"]
  }
};

/**
 * Run the full demonstration
 */
async function runDemo() {
  console.log("═══════════════════════════════════════════════════════════════");
  console.log("      AUTONOMOUS LEASING OPERATOR - WORKFLOW DEMONSTRATION      ");
  console.log("═══════════════════════════════════════════════════════════════\n");

  // Initialize the operator
  console.log("🔧 Initializing Leasing Operator...\n");
  const operator = await createLeasingOperator();

  // ─────────────────────────────────────────────────────────────────────────
  // TEST 1: Qualified Applicant - Full Autonomous Workflow
  // ─────────────────────────────────────────────────────────────────────────
  console.log("───────────────────────────────────────────────────────────────");
  console.log("TEST 1: QUALIFIED APPLICANT - Sarah Chen");
  console.log("Demonstrating: Full autonomous approval workflow");
  console.log("───────────────────────────────────────────────────────────────\n");

  const contact1 = "CONTACT-001-CHEN";
  const result1 = await processApplication(
    operator,
    contact1,
    SAMPLE_APPLICATIONS.qualified
  );

  console.log("📋 OPERATOR RESPONSE:\n");
  console.log(result1.response);
  console.log("\n📁 CONTACT MEMORY STATE:");
  console.log(JSON.stringify(result1.memory, null, 2));

  // ─────────────────────────────────────────────────────────────────────────
  // TEST 2: Conditional Applicant - Requires Additional Steps
  // ─────────────────────────────────────────────────────────────────────────
  console.log("\n\n───────────────────────────────────────────────────────────────");
  console.log("TEST 2: CONDITIONAL APPLICANT - Marcus Johnson");
  console.log("Demonstrating: Conditional decision with follow-up scheduling");
  console.log("───────────────────────────────────────────────────────────────\n");

  const contact2 = "CONTACT-002-JOHNSON";
  const result2 = await processApplication(
    operator,
    contact2,
    SAMPLE_APPLICATIONS.conditional
  );

  console.log("📋 OPERATOR RESPONSE:\n");
  console.log(result2.response);
  console.log("\n📁 CONTACT MEMORY STATE:");
  console.log(JSON.stringify(result2.memory, null, 2));

  // ─────────────────────────────────────────────────────────────────────────
  // TEST 3: Incomplete Application - Dead Air Elimination
  // ─────────────────────────────────────────────────────────────────────────
  console.log("\n\n───────────────────────────────────────────────────────────────");
  console.log("TEST 3: INCOMPLETE APPLICATION - Alex Rivera");
  console.log("Demonstrating: Proactive outreach, dead air elimination");
  console.log("───────────────────────────────────────────────────────────────\n");

  const contact3 = "CONTACT-003-RIVERA";
  const result3 = await processApplication(
    operator,
    contact3,
    SAMPLE_APPLICATIONS.incomplete
  );

  console.log("📋 OPERATOR RESPONSE:\n");
  console.log(result3.response);

  // Execute a follow-up for the incomplete application
  console.log("\n⏰ Executing scheduled follow-up (Dead Air Elimination)...\n");

  const followUp = await executeFollowUp(
    operator,
    contact3,
    "DOCUMENT_REQUEST_FOLLOWUP"
  );

  console.log("📋 FOLLOW-UP RESPONSE:\n");
  console.log(followUp.response);
  console.log("\n📁 UPDATED CONTACT MEMORY:");
  console.log(JSON.stringify(followUp.memory, null, 2));

  // ─────────────────────────────────────────────────────────────────────────
  // SUMMARY: Per-Contact Memory Demonstration
  // ─────────────────────────────────────────────────────────────────────────
  console.log("\n\n═══════════════════════════════════════════════════════════════");
  console.log("               PER-CONTACT MEMORY SUMMARY                        ");
  console.log("═══════════════════════════════════════════════════════════════\n");

  [contact1, contact2, contact3].forEach(contactId => {
    const mem = getContactMemory(contactId);
    console.log(`📧 ${contactId}`);
    console.log(`   Status: ${mem.applicationStatus}`);
    console.log(`   Interactions: ${mem.interactions.length}`);
    console.log(`   Documents: ${mem.documents.length}`);
    console.log(`   Scheduled Follow-ups: ${mem.scheduledFollowUps.length}`);
    console.log(`   Decisions Made: ${mem.decisions.length}\n`);
  });

  console.log("═══════════════════════════════════════════════════════════════");
  console.log("            DEMONSTRATION COMPLETE                              ");
  console.log("═══════════════════════════════════════════════════════════════");
}

// Handle async errors and run
runDemo().catch(error => {
  console.error("❌ Error during demonstration:", error.message);
  console.error(error.stack);
  process.exit(1);
});
