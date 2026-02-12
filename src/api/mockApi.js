const RULE_SETS = [
  { email: { mustEndWith: '.com', minLength: 5 }, age: { min: 18, max: 65 } },
  { email: { mustEndWith: '.org', minLength: 10 }, age: { min: 21, max: 99 } },
];

let ruleIndex = 0;

export async function fetchValidationRules() {
  await new Promise((r) => setTimeout(r, 200));
  const rules = RULE_SETS[ruleIndex % RULE_SETS.length];
  ruleIndex += 1;
  return rules;
}

export async function submitForm(email, age) {
  await new Promise((r) => setTimeout(r, 500));
  if (Math.random() < 0.3) {
    return { success: false, error: 'Server rejected your submission.' };
  }
  return { success: true, data: { email, age, id: crypto.randomUUID() } };
}
