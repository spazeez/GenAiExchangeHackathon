import { config } from 'dotenv';
config();

import '@/ai/flows/extract-requirements-from-document.ts';
import '@/ai/flows/augment-requirements-with-context.ts';
import '@/ai/flows/generate-test-cases-from-requirements.ts';
import '@/ai/flows/validate-test-cases-for-compliance.ts';
import '@/ai/flows/test-case-chatbot-flow.ts';
