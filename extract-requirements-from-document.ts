'use server';
/**
 * @fileOverview Extracts and structures key requirements from uploaded documents using AI.
 *
 * - extractRequirements - A function that handles the extraction process.
 * - ExtractRequirementsInput - The input type for the extractRequirements function.
 * - ExtractRequirementsOutput - The return type for the extractRequirements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractRequirementsInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A document (PDF, Word, XML, Markup) as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractRequirementsInput = z.infer<typeof ExtractRequirementsInputSchema>;

const ExtractRequirementsOutputSchema = z.object({
  document_title: z.string().describe('The title of the document.'),
  version: z.string().describe('The version of the document.'),
  sections: z.array(
    z.object({
      title: z.string().describe('The title of the section.'),
      content: z.string().describe('The content of the section.'),
      requirements: z.array(
        z.object({
          id: z.string().describe('The ID of the requirement.'),
          type: z.string().describe('The type of the requirement (functional, non-functional, security, compliance).'),
          description: z.string().describe('The description of the requirement.'),
          keywords: z.array(z.string()).describe('Keywords associated with the requirement.'),
          compliance_references: z.array(z.string()).describe('Compliance references for the requirement.'),
        })
      ).describe('The requirements in the section.'),
      domain_terms: z.array(z.string()).describe('Domain-specific terms used in the section.'),
    })
  ).describe('The sections of the document.'),
});
export type ExtractRequirementsOutput = z.infer<typeof ExtractRequirementsOutputSchema>;

export async function extractRequirements(input: ExtractRequirementsInput): Promise<ExtractRequirementsOutput> {
  return extractRequirementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractRequirementsPrompt',
  input: {schema: ExtractRequirementsInputSchema},
  output: {schema: ExtractRequirementsOutputSchema},
  prompt: `Extract structured requirements from the following text, focusing on functional, non-functional, security, and compliance aspects relevant to healthcare software. Identify key entities like system components, user roles, data types, and critical operations. Output in JSON format.

Text: {{media url=documentDataUri}}

JSON Schema:
{
    "document_title": "...",
    "version": "...",
    "sections": [
        {
            "title": "...",
            "content": "...",
            "requirements": [
                {
                    "id": "REQ-001",
                    "type": "functional",
                    "description": "The system SHALL allow authenticated clinicians to view patient vital signs in real-time.",
                    "keywords": ["clinician", "patient", "vital signs", "real-time"],
                    "compliance_references": ["HIPAA", "FDA_21_CFR_Part_11"]
                }
            ],
            "domain_terms": ["telemetry", "HL7", "DICOM"]
        }
    ]
}`,
});

const extractRequirementsFlow = ai.defineFlow(
  {
    name: 'extractRequirementsFlow',
    inputSchema: ExtractRequirementsInputSchema,
    outputSchema: ExtractRequirementsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
