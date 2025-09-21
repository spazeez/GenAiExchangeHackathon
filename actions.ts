'use server';

import {
  extractRequirements,
  type ExtractRequirementsOutput,
} from '@/ai/flows/extract-requirements-from-document';
import {
  augmentRequirementsWithContext,
  type AugmentRequirementsWithContextOutput,
} from '@/ai/flows/augment-requirements-with-context';
import {
  generateTestCasesFromRequirements,
  type GenerateTestCasesFromRequirementsOutput,
} from '@/ai/flows/generate-test-cases-from-requirements';
import {
  validateTestCasesForCompliance,
  type ValidateTestCasesForComplianceOutput,
} from '@/ai/flows/validate-test-cases-for-compliance';
import {
  chatAboutTestCases,
} from '@/ai/flows/test-case-chatbot-flow';

export interface ProcessDocumentState {
  extractedData?: ExtractRequirementsOutput;
  augmentedData?: AugmentRequirementsWithContextOutput;
  testCasesData?: GenerateTestCasesFromRequirementsOutput;
  validationData?: ValidateTestCasesForComplianceOutput;
  error?: string;
  _id?: number;
}

export interface ChatState {
  question: string;
  answer: string;
}

const dummyExtractedData: ExtractRequirementsOutput = {
  document_title: "Sample MedTech Device Requirements",
  version: "1.0 (Dummy Data)",
  sections: [
    {
      title: "User Authentication",
      content: "This section covers user login and access control.",
      requirements: [
        {
          id: "REQ-001",
          type: "functional",
          description: "The system SHALL allow authenticated clinicians to log in with a username and password.",
          keywords: ["login", "clinician", "authentication"],
          compliance_references: ["HIPAA"],
        },
        {
          id: "REQ-002",
          type: "security",
          description: "The system SHALL enforce strong password policies.",
          keywords: ["password", "security"],
          compliance_references: ["HIPAA"],
        },
      ],
      domain_terms: ["authentication"],
    },
    {
      title: "Patient Vitals Monitoring",
      content: "Details the real-time monitoring of patient vital signs.",
      requirements: [
        {
          id: "REQ-003",
          type: "functional",
          description: "The system SHALL display real-time patient vital signs, including heart rate and blood pressure.",
          keywords: ["vitals", "real-time", "monitoring"],
          compliance_references: ["FDA 21 CFR Part 11"],
        },
      ],
      domain_terms: ["vital signs", "telemetry"],
    },
  ],
};

const dummyAugmentedData: AugmentRequirementsWithContextOutput = {
  clarificationQuestions: [
    "What is the required refresh rate for 'real-time' vital signs?",
    "What are the specific criteria for the strong password policy (length, characters)?",
  ],
  inferredRequirements: [
    {
      type: "non-functional",
      description: "The system SHALL log all user access and data modification events for audit purposes as per FDA 21 CFR Part 11.",
    },
    {
      type: "security",
      description: "All patient data transmitted between the client and server SHALL be encrypted using TLS 1.2 or higher.",
    },
  ],
  suggestedEdgeCases: [
    "User enters incorrect password more than 5 times.",
    "Network connection is lost while viewing real-time vital signs.",
    "Attempt to access patient data with insufficient privileges.",
  ],
};

const dummyTestCasesData: GenerateTestCasesFromRequirementsOutput = {
  testCases: JSON.stringify([
    {
      case_id: "TC-AUTH-001",
      title: "Verify successful clinician login with valid credentials",
      description: "Ensures a clinician with valid credentials can log in to the system.",
      preconditions: ["A valid clinician account exists with username 'dr_smith'.", "The system is accessible at the login page."],
      test_steps: ["1. Navigate to the login page.", "2. Enter username 'dr_smith'.", "3. Enter the correct password.", "4. Click the 'Login' button."],
      expected_results: "The user is successfully authenticated and redirected to the main dashboard within 3 seconds.",
      priority: "High",
      status: "Draft",
      traceability_links: ["REQ-001"],
      tags: ["functional", "authentication", "positive"],
    },
    {
      case_id: "TC-AUTH-002",
      title: "Verify failed login with invalid password",
      description: "Ensures the system denies access when an incorrect password is provided for a valid username.",
      preconditions: ["A valid clinician account exists with username 'dr_smith'.", "The system is accessible at the login page."],
      test_steps: ["1. Navigate to the login page.", "2. Enter username 'dr_smith'.", "3. Enter an incorrect password.", "4. Click the 'Login' button."],
      expected_results: "An error message 'Invalid username or password.' is displayed to the user. The user is not granted access.",
      priority: "High",
      status: "Draft",
      traceability_links: ["REQ-001", "REQ-002"],
      tags: ["functional", "authentication", "negative", "security"],
    },
    {
      case_id: "TC-VITALS-001",
      title: "Verify real-time vital signs display for a stable patient",
      description: "Ensures that real-time vital signs for a patient with stable readings are displayed correctly and update automatically.",
      preconditions: ["Clinician is logged in.", "A patient with active monitoring is selected.", "Simulated patient data is stable."],
      test_steps: ["1. Navigate to the patient dashboard for the selected patient.", "2. Observe the 'Vital Signs' panel for 1 minute."],
      expected_results: "The heart rate, blood pressure, and oxygen saturation values are displayed correctly, match the simulated source, and update every 5 seconds.",
      priority: "High",
      status: "Draft",
      traceability_links: ["REQ-003"],
      tags: ["functional", "monitoring", "UI", "positive"],
    },
    {
        case_id: "TC-VITALS-002",
        title: "Verify critical alert for out-of-range vital signs",
        description: "Ensures that a visual and audible alert is triggered when a patient's vital signs go beyond critical thresholds.",
        preconditions: ["Clinician is logged in and viewing the patient dashboard.", "Simulated patient data is configured to drop below a critical threshold (e.g., SpO2 < 90%)."],
        test_steps: ["1. Start the patient data simulation.", "2. Wait for the SpO2 value to fall to 89%.", "3. Observe the UI and listen for audio output."],
        expected_results: "The SpO2 display turns red and flashes. A loud, continuous alarm sound is emitted from the user's device. An alert is logged in the system.",
        priority: "High",
        status: "Draft",
        traceability_links: ["REQ-003"],
        tags: ["functional", "monitoring", "alerting", "safety"],
    },
    {
        case_id: "TC-COMP-001",
        title: "Verify audit trail creation for patient data access",
        description: "Ensures that an audit trail is created whenever a user views a patient's record, as per FDA 21 CFR Part 11.",
        preconditions: ["Clinician 'dr_smith' is logged in.", "An administrator user exists to view audit logs."],
        test_steps: ["1. As 'dr_smith', navigate to and view the record for patient 'PID-123'.", "2. Log out as 'dr_smith'.", "3. Log in as the administrator.", "4. Navigate to the Audit Trail section.", "5. Filter logs for today's date and user 'dr_smith'."],
        expected_results: "An audit log entry is present, showing that 'dr_smith' accessed 'PID-123' with a timestamp matching the time of access.",
        priority: "Medium",
        status: "Draft",
        traceability_links: ["INFERRED-001"],
        tags: ["compliance", "security", "audit"],
    }
  ]),
};

const dummyValidationData: ValidateTestCasesForComplianceOutput = {
  complianceStatus: "needs_review",
  issues: [
    {
      caseId: "TC-AUTH-001",
      type: "missing_coverage",
      description: "Test case does not verify audit trail creation on login, as required by FDA 21 CFR Part 11.",
    },
    {
      caseId: "TC-VITALS-001",
      type: "non_compliant_step",
      description: "Test case does not include a step to verify data accuracy against a calibrated source.",
    },
  ],
  traceabilityReport: [
    {
      requirementId: "REQ-001",
      coveredByTestCases: ["TC-AUTH-001"],
      status: "fully_covered",
    },
    {
      requirementId: "REQ-002",
      coveredByTestCases: [],
      status: "not_covered",
    },
    {
      requirementId: "REQ-003",
      coveredByTestCases: ["TC-VITALS-001"],
      status: "fully_covered",
    },
  ],
};

export async function processDocument(
  prevState: ProcessDocumentState,
  formData: FormData,
): Promise<ProcessDocumentState> {
  const file = formData.get('document') as File;
  if (!file || file.size === 0) {
    return { error: 'Please provide a document.' };
  }
  
  // Return dummy data instead of processing
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        extractedData: dummyExtractedData,
        augmentedData: dummyAugmentedData,
        testCasesData: dummyTestCasesData,
        validationData: dummyValidationData,
        _id: Date.now(),
      });
    }, 1500); // Simulate a short delay
  });
}

export async function chatWithTestCases(
  prevState: ChatState | undefined,
  formData: FormData
): Promise<ChatState> {
  const question = formData.get('question') as string;
  const testCases = formData.get('testCases') as string;

  if (!question || !testCases) {
    return { question: question, answer: "I can't answer without a question and the test case context." };
  }
  
  const response = await chatAboutTestCases({ testCases, question });
  
  return {
    question,
    answer: response.answer,
  };
}
