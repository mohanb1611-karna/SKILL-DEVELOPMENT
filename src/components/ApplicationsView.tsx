import { ExternalLink, Trash2 } from 'lucide-react';
import { ApplicationStatus, SavedScholarshipEntry, Scholarship } from '../types';

interface ApplicationsViewProps {
  scholarships: Scholarship[];
  savedEntries: SavedScholarshipEntry[];
  onUpdateStatus: (scholarshipId: string, status: ApplicationStatus) => void;
  onToggleDocCheck: (scholarship: Scholarship, docLabel: string) => void;
  onUpdateNotes: (scholarshipId: string, notes: string) => void;
  onRemoveSaved: (scholarshipId: string) => void;
  onNavigateToFinder: () => void;
}

const STATUSES: ApplicationStatus[] = ['Interested', 'In Progress', 'Submitted'];

export function ApplicationsView({
  scholarships,
  savedEntries,
  onUpdateStatus,
  onToggleDocCheck,
  onUpdateNotes,
  onRemoveSaved,
  onNavigateToFinder,
}: ApplicationsViewProps) {
  const enriched = savedEntries
    .map((entry) => {
      const scholarship = scholarships.find((s) => s.id === entry.scholarshipId);
      return scholarship ? { entry, scholarship } : null;
    })
    .filter((item): item is { entry: SavedScholarshipEntry; scholarship: Scholarship } =>
      Boolean(item),
    )
    .sort((a, b) => a.scholarship.deadline.localeCompare(b.scholarship.deadline));

  const submittedCount = enriched.filter((e) => e.entry.status === 'Submitted').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Saved Applications &amp; Document Checklist
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Track submission stages, verify required documents for each saved scholarship, and keep
            personal essay reminders organized ahead of deadlines.
          </p>
        </div>

        <div className="text-right shrink-0">
          <div className="text-xs font-medium text-slate-500">Tracked Applications</div>
          <div className="mt-0.5 font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {enriched.length} saved · {submittedCount} submitted
          </div>
        </div>
      </div>

      {enriched.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
          <h2 className="text-base font-semibold text-slate-900">
            No saved scholarships yet
          </h2>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            Browse the Scholarship Finder directory and save awards to build your personalized
            application checklist.
          </p>
          <button
            type="button"
            onClick={onNavigateToFinder}
            className="mt-4 inline-flex items-center rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors"
          >
            Browse Scholarship Finder
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {enriched.map(({ entry, scholarship }) => {
            const doneDocs = entry.completedDocs.length;
            const totalDocs = scholarship.requiredDocuments.length;
            const readiness = totalDocs > 0 ? Math.round((doneDocs / totalDocs) * 100) : 0;

            return (
              <div
                key={scholarship.id}
                className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{scholarship.provider}</span>
                      <span aria-hidden="true">·</span>
                      <span>{scholarship.country}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-slate-700 tabular-nums">
                        Deadline {scholarship.deadline}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-slate-700 tabular-nums">
                        ${scholarship.amountUsd.toLocaleString()}
                      </span>
                    </div>
                    <h2 className="mt-1 text-lg font-semibold text-slate-900">
                      {scholarship.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-md">
                      {STATUSES.map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => onUpdateStatus(scholarship.id, status)}
                          className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                            entry.status === status
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>

                    <a
                      href={scholarship.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${scholarship.title} official portal`}
                      className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>

                    <button
                      type="button"
                      onClick={() => onRemoveSaved(scholarship.id)}
                      aria-label={`Remove ${scholarship.title}`}
                      className="rounded-md border border-slate-200 p-2 text-slate-500 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                      <span>Required Documents</span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        {doneDocs}/{totalDocs} ({readiness}%)
                      </span>
                    </div>
                    <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                      {scholarship.requiredDocuments.map((doc) => {
                        const isChecked = entry.completedDocs.includes(doc);
                        return (
                          <label
                            key={doc}
                            className="flex items-center gap-3 px-3.5 py-2.5 text-sm cursor-pointer hover:bg-slate-50"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => onToggleDocCheck(scholarship, doc)}
                              className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                            />
                            <span
                              className={
                                isChecked ? 'text-slate-500 line-through' : 'text-slate-800'
                              }
                            >
                              {doc}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={`app-notes-${scholarship.id}`}
                      className="block text-xs font-semibold text-slate-700 mb-2"
                    >
                      Application Notes &amp; Referee Reminders
                    </label>
                    <textarea
                      id={`app-notes-${scholarship.id}`}
                      rows={5}
                      value={entry.notes}
                      onChange={(e) => onUpdateNotes(scholarship.id, e.target.value)}
                      placeholder="Track recommender outreach, essay drafts, or portal login details..."
                      className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
