const templates = {
  launch: ["Confirm the goal, audience and success metric", "List the key assets, approvals and dependencies", "Break the work into milestones with owners and dates", "Review progress, resolve blockers and capture learnings"],
  report: ["Define the question and the decision this report should support", "Gather and validate the source data", "Draft the key findings with supporting evidence", "Review with stakeholders and publish the final version"],
  design: ["Clarify the user, problem and desired outcome", "Collect references and note the key constraints", "Sketch a few low-fidelity directions", "Review feedback, refine the chosen direction and hand off"],
  interview: ["Review the role and identify the core skills being assessed", "Prepare concise examples of relevant work", "Practice explaining tradeoffs and technical decisions", "Prepare questions and confirm interview logistics"],
  generic: ["Define a clear outcome and how you will know it is complete", "Gather the materials, context and people you need", "Complete the highest-impact part first", "Review the result and record the next action"],
};

function selectTemplate(text) {
  const value = text.toLowerCase();
  if (/launch|release|campaign|event/.test(value)) return templates.launch;
  if (/report|analysis|research|metrics/.test(value)) return templates.report;
  if (/design|prototype|interface|website/.test(value)) return templates.design;
  if (/interview|job|application|resume/.test(value)) return templates.interview;
  return templates.generic;
}

export function mockAssist({ title, description = "", mode = "breakdown" }) {
  const steps = selectTemplate(`${title} ${description}`).map((text) => ({ title: text, completed: false }));
  const cleanTitle = title.trim().replace(/[.!?]+$/, "");
  const draftedDescription = description.trim() || `Make progress on ${cleanTitle.toLowerCase()} with a clear outcome, focused work session and a quick review before marking it complete.`;
  return {
    provider: "mock",
    mode,
    description: draftedDescription,
    steps,
    note: "Demo assistant: suggestions are generated from local rules, not an external AI model.",
  };
}
