import { API } from './apiBase';

export interface CheckResult {
  is_correct: boolean;
  explanation: string;
  correct_answer: string;
}

export interface Problem {
  id: string;
  topic: number;
  statement: string;
  answer: string;
  explanation: string;
}

export interface TopicsData {
  topics: Record<string, { name: string; emoji: string }>;
  problems: Problem[];
}

export async function fetchTestProblems(count = 3): Promise<Pick<Problem, 'id' | 'topic' | 'statement'>[]> {
  const r = await fetch(`${API}/assessment/test-problems?count=${count}`);
  const d = await r.json();
  return d.problems;
}

export async function checkAnswer(problemId: string, userAnswer: string): Promise<CheckResult> {
  const r = await fetch(`${API}/check-answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ problem_id: problemId, user_answer: userAnswer }),
  });
  return await r.json();
}

export async function sendChatMessage(
  messages: { role: string; content: string }[],
  problemId?: string
): Promise<{ reply: string; usage: Record<string, number> }> {
  const r = await fetch(`${API}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, problem_id: problemId }),
  });
  return await r.json();
}

export async function fetchProgress(token: string): Promise<string[]> {
  const r = await fetch(`${API}/progress`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!r.ok) return [];
  const d = await r.json();
  return d.solved_ids || [];
}

export interface Assessment {
  readiness: string;
  target_score: string;
}

export async function fetchAssessment(token: string): Promise<Assessment | null> {
  try {
    const r = await fetch(`${API}/progress/assessment`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!r.ok) return null;
    const d = await r.json();
    return d.assessment || null;
  } catch {
    return null;
  }
}

export async function saveAssessment(token: string, a: Assessment): Promise<void> {
  try {
    await fetch(`${API}/progress/assessment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(a),
    });
  } catch {
    // best-effort
  }
}

export async function saveProgress(token: string, problemId: string, answerText?: string): Promise<void> {
  try {
    await fetch(`${API}/progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ problem_id: problemId, answer_text: answerText ?? null }),
    });
  } catch {
    // best-effort: фронт всё равно держит локальное состояние
  }
}

export async function fetchTopicsAndProblems(): Promise<TopicsData> {
  const [t, p] = await Promise.all([
    fetch(`${API}/assessment/topics`).then(r => r.json()),
    fetch(`${API}/problems`).then(r => r.json()),
  ]);
  return { topics: t.topics, problems: p.problems };
}
