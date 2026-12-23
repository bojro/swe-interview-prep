export interface Problem {
  id: string;
  title: string;
  description: string; // from problem.md first content line
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  className: string;
  timeLimit: number; // minutes
  languages: string[];
  starterCode: Record<string, string>;
  levels: ProblemLevel[];
}

export interface ProblemLevel {
  level: 1 | 2 | 3 | 4;
  title: string;
  summary: string; // first line after heading
  description: string; // markdown
  testCases: TestSuite;
  // Kit additions, filled in by the server on the copy it sends to the browser:
  hiddenCount?: number; // how many hidden tests the level has (the tests themselves are never sent)
  locked?: boolean; // true when the statement and tests were withheld because the level is not open yet
}

export interface TestSuite {
  visible: TestCase[];
  hidden: TestCase[];
}

export interface TestCase {
  name: string;
  operations: (string | number | boolean | null)[][];
  expected: string[];
}
