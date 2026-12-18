import { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { DevelopmentStep } from '../types';

interface ChecklistViewProps {
  steps: DevelopmentStep[];
  onToggleSubtask: (stepId: string, subtaskId: string) => void;
  onToggleAllSubtasks: (stepId: string) => void;
  onUpdateNote: (stepId: string, note: string) => void;
  onResetChecklist: () => void;
}

type PhaseFilter = 'All' | DevelopmentStep['phase'];

export function ChecklistView({
  steps,
  onToggleSubtask,
  onToggleAllSubtasks,
  onUpdateNote,
  onResetChecklist,
}: ChecklistViewProps) {
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('All');
  const [expandedStepId, setExpandedStepId] = useState<string | null>('step-1');
  const [confirmReset, setConfirmReset] = useState(false);

  const stats = useMemo(() => {
    const totalSubtasks = steps.reduce((sum, s) => sum + s.subtasks.length, 0);
    const doneSubtasks = steps.reduce(
      (sum, s) => sum + s.subtasks.filter((t) => t.done).length,
      0,
    );
    const completedSteps = steps.filter(
      (s) => s.subtasks.length > 0 && s.subtasks.every((t) => t.done),
    ).length;
    const percent = totalSubtasks > 0 ? Math.round((doneSubtasks / totalSubtasks) * 100) : 0;
    return { totalSubtasks, doneSubtasks, completedSteps, percent };
  }, [steps]);

  const filteredSteps = useMemo(() => {
    if (phaseFilter === 'All') return steps;
    return steps.filter((s) => s.phase === phaseFilter);
  }, [steps, phaseFilter]);

  const phases: PhaseFilter[] = ['All', 'Discovery', 'Design', 'Engineering', 'Launch'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Development Steps Checklist
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Track the 8-stage software engineering lifecycle from problem discovery to online
            deployment. Check off deliverables and record implementation notes as you build.
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <div className="text-right">
            <div className="text-xs font-medium text-slate-500">Overall Completion</div>
            <div className="mt-0.5 font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {stats.percent}%{' '}
              <span className="text-xs font-normal text-slate-500">
                ({stats.doneSubtasks}/{stats.totalSubtasks} tasks)
              </span>
            </div>
          </div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetChecklist();
                  setConfirmReset(false);
                }}
                className="rounded-md bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700 transition-colors whitespace-nowrap shrink-0"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Progress Track */}
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 mb-3">
          <span>
            Milestones Completed:{' '}
            <strong className="font-mono font-semibold text-slate-900 tabular-nums">
              {stats.completedSteps} / {steps.length}
            </strong>
          </span>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md overflow-x-auto">
            {phases.map((phase) => (
              <button
                key={phase}
                type="button"
                onClick={() => setPhaseFilter(phase)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  phaseFilter === phase
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {phase}
              </button>
            ))}
          </div>
        </div>
        <div className="h-2 w-full bg-slate-100 rounded overflow-hidden">
          <div
            className="h-full bg-blue-700 transition-all duration-200"
            style={{ width: `${stats.percent}%` }}
          />
        </div>
      </div>

      {/* Steps List */}
      <div className="space-y-3">
        {filteredSteps.map((step) => {
          const doneCount = step.subtasks.filter((t) => t.done).length;
          const isComplete = step.subtasks.length > 0 && doneCount === step.subtasks.length;
          const isExpanded = expandedStepId === step.id;

          return (
            <div
              key={step.id}
              className="bg-white border border-slate-200 rounded-lg overflow-hidden"
            >
              <div className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="flex items-start gap-4 min-w-0">
                  <button
                    type="button"
                    aria-label={`Mark step ${step.stepNumber} ${isComplete ? 'incomplete' : 'complete'}`}
                    onClick={() => onToggleAllSubtasks(step.id)}
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border transition-colors ${
                      isComplete
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-300 bg-white text-transparent hover:border-blue-600'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  </button>

                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setExpandedStepId(isExpanded ? null : step.id)}
                      className="text-left group focus:outline-none"
                    >
                      <h2
                        className={`text-base font-semibold transition-colors ${
                          isComplete
                            ? 'text-slate-500 line-through decoration-slate-300'
                            : 'text-slate-900 group-hover:text-blue-700'
                        }`}
                      >
                        {String(step.stepNumber).padStart(2, '0')}. {step.title}
                      </h2>
                    </button>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{step.phase}</span>
                      <span aria-hidden="true">·</span>
                      <span>Deliverable: {step.deliverable}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-mono tabular-nums ${
                          isComplete ? 'text-emerald-700 font-medium' : 'text-slate-600'
                        }`}
                      >
                        {doneCount}/{step.subtasks.length} done
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedStepId(isExpanded ? null : step.id)}
                  aria-expanded={isExpanded}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
                >
                  {isExpanded ? 'Hide Details' : 'Details'}
                  {isExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              {isExpanded && (
                <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-4 space-y-4">
                  <p className="text-sm text-slate-700 leading-relaxed max-w-3xl">{step.summary}</p>

                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-700">Action Subtasks</div>
                    <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-md">
                      {step.subtasks.map((subtask) => (
                        <label
                          key={subtask.id}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm cursor-pointer hover:bg-slate-50 transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={subtask.done}
                            onChange={() => onToggleSubtask(step.id, subtask.id)}
                            className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                          />
                          <span
                            className={
                              subtask.done ? 'text-slate-500 line-through' : 'text-slate-800'
                            }
                          >
                            {subtask.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={`note-${step.id}`}
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Implementation Notes
                    </label>
                    <textarea
                      id={`note-${step.id}`}
                      rows={2}
                      value={step.notes}
                      onChange={(e) => onUpdateNote(step.id, e.target.value)}
                      placeholder="Record decisions, API routes, or test findings..."
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
