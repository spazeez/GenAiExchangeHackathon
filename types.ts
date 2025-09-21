export interface TestCase {
  case_id: string;
  title: string;
  description: string;
  preconditions: string[];
  test_steps: string[];
  expected_results: string;
  priority: 'High' | 'Medium' | 'Low';
  status: string;
  traceability_links: string[];
  tags: string[];
}
