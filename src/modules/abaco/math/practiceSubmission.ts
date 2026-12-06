export function submitPracticeResponse(input: {
  value: string; closed: boolean; previousWrong: readonly string[]; hintLevel: number;
  evaluate: (value: string) => boolean;
  record: (correct: boolean, assisted: boolean) => { xpDelta: number };
}) {
  const value = input.value.trim();
  if (input.closed || !value || input.previousWrong.includes(value)) return null;
  const correct = input.evaluate(value);
  const assisted = input.hintLevel > 0 || input.previousWrong.length > 0;
  const { xpDelta } = input.record(correct, assisted);
  return { value, correct, assisted, xpDelta, retry: !correct && input.previousWrong.length === 0 };
}
