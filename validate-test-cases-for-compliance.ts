'use server';
/**
 * @fileOverview A test case compliance validation AI agent.
 *
 * - validateTestCasesForCompliance - A function that handles the test case compliance validation process.
 * - ValidateTestCasesForComplianceInput - The input type for the validateTestCasesForCompliance function.
 * - ValidateTestCasesForComplianceOutput - The return type for the validateTestCasesForCompliance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidateTestCasesForComplianceInputSchema = z.object({
  generatedTestCases: z.string().describe('A JSON array of generated test cases.'),
  relevantComplianceSections: z.string().describe('A JSON array of relevant compliance sections.'),
  complianceStandards: z.array(z.string()).describe('A list of compliance standards to check against.'),
});
export type ValidateTestCasesForComplianceInput = z.infer<typeof ValidateTestCasesForComplianceInputSchema>;

const ValidateTestCasesForComplianceOutputSchema = z.object({
  complianceStatus: z.enum(['compliant', 'non-compliant', 'needs_review']).describe('The overall compliance status of the test cases.'),
  issues: z.array(
    z.object({
      caseId: z.string().describe('The ID of the test case with issues.'),
      type: z.enum(['missing_coverage', 'non_compliant_step']).describe('The type of compliance issue.'),
      description: z.string().describe('A description of the compliance issue.'),
    })
  ).describe('A list of compliance issues found in the test cases.'),
  traceabilityReport: z.array(
    z.object({
      requirementId: z.string().describe('The ID of the requirement.'),
      coveredByTestCases: z.array(z.string()).describe('A list of test case IDs that cover the requirement.'),
      status: z.enum(['fully_covered', 'partially_covered', 'not_covered']).describe('The coverage status of the requirement.'),
    })
  ).describe('A report on the traceability of requirements to test cases.'),
});
export type ValidateTestCasesForComplianceOutput = z.infer<typeof ValidateTestCasesForComplianceOutputSchema>;

export async function validateTestCasesForCompliance(input: ValidateTestCasesForComplianceInput): Promise<ValidateTestCasesForComplianceOutput> {
  return validateTestCasesForComplianceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'validateTestCasesForCompliancePrompt',
  input: {schema: ValidateTestCasesForComplianceInputSchema},
  output: {schema: ValidateTestCasesForComplianceOutputSchema},
  prompt: `Review the following test cases for compliance with specified healthcare regulations.
For each test case, identify any missing elements or ambiguities that could lead to non-compliance.
Specifically, check for adherence to: {{{complianceStandards}}}.
Assess if the test case sufficiently covers the associated requirements and compliance obligations.

Test Cases: {{{generatedTestCases}}}
Relevant Compliance Rules: {{{relevantComplianceSections}}}

Output a JSON object with the following schema:
{
    "compliance_status": "compliant",
    "issues": [
        {
            "case_id": "TC-VP-001",
            "type": "missing_coverage",
            "description": "Test case does not explicitly verify audit trail for data modification, required by FDA 21 CFR Part 11.300."
        }
    ],
    "traceability_report": [
        {"requirement_id": "REQ-001", "covered_by_test_cases": ["TC-VP-001", "TC-NEG-002"], "status": "fully_covered"}
    ]
}
`,
});

const validateTestCasesForComplianceFlow = ai.defineFlow(
  {
    name: 'validateTestCasesForComplianceFlow',
    inputSchema: ValidateTestCasesForComplianceInputSchema,
    outputSchema: ValidateTestCasesForComplianceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
