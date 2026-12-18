import {
  DevelopmentStep,
  HardwareRequirement,
  SavedScholarshipEntry,
  Scholarship,
  SoftwareRequirement,
} from '../types';

export function buildChecklistMarkdown(params: {
  steps: DevelopmentStep[];
  software: SoftwareRequirement[];
  hardware: HardwareRequirement[];
  scholarships: Scholarship[];
  savedEntries: SavedScholarshipEntry[];
}) {
  const { steps, software, hardware, scholarships, savedEntries } = params;
  const lines: string[] = [];

  lines.push('# Scholarship Finder — Project & Application Checklist');
  lines.push('');
  lines.push(`Generated: ${new Date().toISOString().slice(0, 10)}`);
  lines.push('');

  lines.push('## 1. Software Requirements');
  for (const item of software) {
    const mark = item.checked ? 'x' : ' ';
    const choice = item.selectedOption ? ` (${item.selectedOption})` : '';
    lines.push(`- [${mark}] **${item.name}**${choice} — ${item.description}`);
  }
  lines.push('');

  lines.push('## 2. Hardware Requirements');
  for (const item of hardware) {
    const mark = item.checked ? 'x' : ' ';
    lines.push(`- [${mark}] **${item.name}** — ${item.specification}`);
  }
  lines.push('');

  lines.push('## 3. Development Steps');
  for (const step of steps) {
    const allDone = step.subtasks.length > 0 && step.subtasks.every((s) => s.done);
    lines.push(`### [${allDone ? 'x' : ' '}] ${step.stepNumber}. ${step.title} (${step.phase})`);
    lines.push(`Deliverable: ${step.deliverable}`);
    for (const sub of step.subtasks) {
      lines.push(`  - [${sub.done ? 'x' : ' '}] ${sub.label}`);
    }
    if (step.notes.trim()) {
      lines.push(`  - Notes: ${step.notes.trim()}`);
    }
    lines.push('');
  }

  lines.push('## 4. Saved Scholarships & Application Progress');
  if (savedEntries.length === 0) {
    lines.push('- No scholarships saved yet.');
  } else {
    for (const entry of savedEntries) {
      const sch = scholarships.find((s) => s.id === entry.scholarshipId);
      if (!sch) continue;
      lines.push(
        `- **${sch.title}** (${sch.provider}) — Status: ${entry.status} | Deadline: ${sch.deadline} | Docs: ${entry.completedDocs.length}/${sch.requiredDocuments.length}`,
      );
    }
  }

  return lines.join('\n');
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
