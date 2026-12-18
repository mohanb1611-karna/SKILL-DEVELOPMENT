import { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Plus, Search, X } from 'lucide-react';
import {
  DegreeLevel,
  FieldOfStudy,
  FundingType,
  SavedScholarshipEntry,
  Scholarship,
} from '../types';

interface ScholarshipFinderViewProps {
  scholarships: Scholarship[];
  savedEntries: SavedScholarshipEntry[];
  onToggleSave: (scholarship: Scholarship) => void;
  onToggleDocCheck: (scholarship: Scholarship, docLabel: string) => void;
  onAddCustomScholarship: (scholarship: Omit<Scholarship, 'id' | 'isCustom'>) => void;
}

type SortKey = 'deadline' | 'amount' | 'title';

function getDaysUntil(isoDate: string): number {
  const target = new Date(`${isoDate}T00:00:00`);
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function ScholarshipFinderView({
  scholarships,
  savedEntries,
  onToggleSave,
  onToggleDocCheck,
  onAddCustomScholarship,
}: ScholarshipFinderViewProps) {
  const [search, setSearch] = useState('');
  const [degreeFilter, setDegreeFilter] = useState<'All' | DegreeLevel>('All');
  const [fieldFilter, setFieldFilter] = useState<'All' | FieldOfStudy>('All');
  const [fundingFilter, setFundingFilter] = useState<'All' | FundingType>('All');
  const [sortKey, setSortKey] = useState<SortKey>('deadline');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Add Scholarship Form State
  const [newTitle, setNewTitle] = useState('');
  const [newProvider, setNewProvider] = useState('');
  const [newCountry, setNewCountry] = useState('');
  const [newDegree, setNewDegree] = useState<DegreeLevel>("Master's");
  const [newField, setNewField] = useState<FieldOfStudy>('Computer Science & Engineering');
  const [newFunding, setNewFunding] = useState<FundingType>('Full Tuition + Stipend');
  const [newAmount, setNewAmount] = useState('25000');
  const [newDeadline, setNewDeadline] = useState('2027-06-15');
  const [newSummary, setNewSummary] = useState('');
  const [newDocsRaw, setNewDocsRaw] = useState(
    'Academic Transcripts, Statement of Purpose, Two Letters of Recommendation',
  );
  const [newUrl, setNewUrl] = useState('https://');
  const [formError, setFormError] = useState('');

  const filteredScholarships = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scholarships
      .filter((item) => {
        if (degreeFilter !== 'All' && item.degreeLevel !== degreeFilter && item.degreeLevel !== 'All Levels') {
          return false;
        }
        if (fieldFilter !== 'All' && item.field !== fieldFilter && item.field !== 'All Fields') {
          return false;
        }
        if (fundingFilter !== 'All' && item.fundingType !== fundingFilter) {
          return false;
        }
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.provider.toLowerCase().includes(q) ||
          item.country.toLowerCase().includes(q) ||
          item.field.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortKey === 'amount') return b.amountUsd - a.amountUsd;
        if (sortKey === 'title') return a.title.localeCompare(b.title);
        return a.deadline.localeCompare(b.deadline);
      });
  }, [scholarships, search, degreeFilter, fieldFilter, fundingFilter, sortKey]);

  const selectedScholarship = useMemo(
    () => scholarships.find((s) => s.id === selectedId) ?? null,
    [scholarships, selectedId],
  );

  const selectedSavedEntry = useMemo(
    () => savedEntries.find((e) => e.scholarshipId === selectedId) ?? null,
    [savedEntries, selectedId],
  );

  const totalFundingAvailable = useMemo(
    () => filteredScholarships.reduce((sum, s) => sum + s.amountUsd, 0),
    [filteredScholarships],
  );

  function handleResetFilters() {
    setSearch('');
    setDegreeFilter('All');
    setFieldFilter('All');
    setFundingFilter('All');
  }

  function handleCreateScholarship(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newProvider.trim() || !newCountry.trim()) {
      setFormError('Please enter a scholarship title, provider, and destination country.');
      return;
    }
    const parsedAmount = Number(newAmount);
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setFormError('Please enter a valid award amount greater than 0.');
      return;
    }
    const docs = newDocsRaw
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);

    onAddCustomScholarship({
      title: newTitle.trim(),
      provider: newProvider.trim(),
      country: newCountry.trim(),
      degreeLevel: newDegree,
      field: newField,
      fundingType: newFunding,
      amountUsd: parsedAmount,
      deadline: newDeadline,
      eligibilitySummary:
        newSummary.trim() || 'Custom scholarship added to your personal finder directory.',
      requiredDocuments: docs.length > 0 ? docs : ['Academic Transcripts', 'Application Form'],
      officialUrl: newUrl.trim().startsWith('http') ? newUrl.trim() : 'https://example.org',
    });

    setFormError('');
    setNewTitle('');
    setNewProvider('');
    setNewCountry('');
    setNewSummary('');
    setShowAddModal(false);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Scholarship Finder Directory
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Search verified international scholarships, filter by degree and field of study, inspect
            required application documents, and save opportunities to your personal tracker.
          </p>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <div className="text-right">
            <div className="text-xs font-medium text-slate-500">Matching Pool</div>
            <div className="mt-0.5 font-mono text-lg font-semibold text-slate-900 tabular-nums">
              {filteredScholarships.length} grants · ${totalFundingAvailable.toLocaleString()}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Scholarship
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, provider, country, or field..."
            aria-label="Search scholarships"
            className="w-full rounded-md border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={degreeFilter}
          onChange={(e) => setDegreeFilter(e.target.value as 'All' | DegreeLevel)}
          aria-label="Filter by degree level"
          className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="All">All Degree Levels</option>
          <option value="Undergraduate">Undergraduate</option>
          <option value="Master's">Master&apos;s</option>
          <option value="PhD">PhD</option>
        </select>

        <select
          value={fieldFilter}
          onChange={(e) => setFieldFilter(e.target.value as 'All' | FieldOfStudy)}
          aria-label="Filter by field of study"
          className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="All">All Fields of Study</option>
          <option value="Computer Science & Engineering">Computer Science &amp; Engineering</option>
          <option value="STEM & Research">STEM &amp; Research</option>
          <option value="Business & Economics">Business &amp; Economics</option>
          <option value="Public Policy & Arts">Public Policy &amp; Arts</option>
        </select>

        <div className="flex items-center gap-2">
          <select
            value={fundingFilter}
            onChange={(e) => setFundingFilter(e.target.value as 'All' | FundingType)}
            aria-label="Filter by funding type"
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="All">All Funding Types</option>
            <option value="Full Tuition + Stipend">Full Tuition + Stipend</option>
            <option value="Partial Tuition">Partial Tuition</option>
            <option value="Research Grant">Research Grant</option>
          </select>
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            aria-label="Sort scholarships"
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="deadline">Sort: Deadline</option>
            <option value="amount">Sort: Award</option>
            <option value="title">Sort: Name</option>
          </select>
        </div>
      </div>

      {/* Directory Table */}
      {filteredScholarships.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
          <h2 className="text-base font-semibold text-slate-900">
            No scholarships match your filters
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Broaden your degree level, field of study, or search keywords to see available awards.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex items-center rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Scholarship &amp; Provider</th>
                  <th className="py-3 px-4">Country</th>
                  <th className="py-3 px-4">Degree &amp; Field</th>
                  <th className="py-3 px-4 text-right">Est. Award</th>
                  <th className="py-3 px-4 text-right">Deadline</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredScholarships.map((item) => {
                  const isSaved = savedEntries.some((e) => e.scholarshipId === item.id);
                  const daysLeft = getDaysUntil(item.deadline);
                  const urgencyColor =
                    daysLeft <= 45 ? 'text-amber-700 font-medium' : 'text-slate-600';

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-4 max-w-xs">
                        <button
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                          className="text-left font-semibold text-slate-900 hover:text-blue-700 transition-colors"
                        >
                          {item.title}
                        </button>
                        <div className="mt-0.5 text-xs text-slate-500 truncate">
                          {item.provider} · {item.fundingType}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                        {item.country}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        <div className="font-medium text-slate-800">{item.degreeLevel}</div>
                        <div className="text-slate-500">{item.field}</div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-medium text-slate-900 tabular-nums whitespace-nowrap">
                        ${item.amountUsd.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="font-mono text-xs text-slate-900 tabular-nums">
                          {item.deadline}
                        </div>
                        <div className={`text-xs tabular-nums ${urgencyColor}`}>
                          {daysLeft > 0 ? `${daysLeft}d left` : 'Closed'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedId(item.id)}
                            className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                          >
                            Checklist
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleSave(item)}
                            aria-label={isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
                            className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              isSaved
                                ? 'bg-blue-700 text-white hover:bg-blue-800'
                                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <Bookmark className="h-3.5 w-3.5" />
                            {isSaved ? 'Saved' : 'Save'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Scholarship Detail & Document Checklist Drawer */}
      {selectedScholarship && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-slate-900/40"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-scholarship-title"
        >
          <div className="w-full max-w-lg bg-white h-full overflow-y-auto border-l border-slate-200 p-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <div className="text-xs text-slate-500">
                    {selectedScholarship.country} · {selectedScholarship.degreeLevel} ·{' '}
                    {selectedScholarship.fundingType}
                  </div>
                  <h2
                    id="drawer-scholarship-title"
                    className="mt-1 text-xl font-bold text-slate-900"
                  >
                    {selectedScholarship.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{selectedScholarship.provider}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close details"
                  className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-md p-4">
                <div>
                  <div className="text-xs text-slate-500">Estimated Value</div>
                  <div className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                    ${selectedScholarship.amountUsd.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Application Deadline</div>
                  <div className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                    {selectedScholarship.deadline}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-700">Eligibility Summary</h3>
                <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                  {selectedScholarship.eligibilitySummary}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-semibold text-slate-700">
                    Application Document Checklist
                  </h3>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {selectedSavedEntry ? selectedSavedEntry.completedDocs.length : 0}/
                    {selectedScholarship.requiredDocuments.length} ready
                  </span>
                </div>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                  {selectedScholarship.requiredDocuments.map((doc) => {
                    const checked = selectedSavedEntry?.completedDocs.includes(doc) ?? false;
                    return (
                      <label
                        key={doc}
                        className="flex items-center gap-3 px-4 py-3 text-sm cursor-pointer hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleDocCheck(selectedScholarship, doc)}
                          className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                        />
                        <span className={checked ? 'text-slate-500 line-through' : 'text-slate-800'}>
                          {doc}
                        </span>
                      </label>
                    );
                  })}
                </div>
                {!selectedSavedEntry && (
                  <p className="mt-2 text-xs text-slate-500">
                    Checking a document automatically saves this scholarship to your Applications
                    tracker.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              <a
                href={selectedScholarship.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline"
              >
                Official Program Portal
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => onToggleSave(selectedScholarship)}
                className={`rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedSavedEntry
                    ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    : 'bg-blue-700 text-white hover:bg-blue-800'
                }`}
              >
                {selectedSavedEntry ? 'Remove from Saved' : 'Save Scholarship'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Scholarship Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-scholarship-title"
        >
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-5">
              <h2 id="add-scholarship-title" className="text-lg font-bold text-slate-900">
                Add Custom Scholarship
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateScholarship} className="space-y-4">
              {formError && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Scholarship Title
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g., National STEM Merit Fellowship"
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Provider / Institution
                  </label>
                  <input
                    type="text"
                    required
                    value={newProvider}
                    onChange={(e) => setNewProvider(e.target.value)}
                    placeholder="e.g., Ministry of Education"
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Destination Country
                  </label>
                  <input
                    type="text"
                    required
                    value={newCountry}
                    onChange={(e) => setNewCountry(e.target.value)}
                    placeholder="e.g., Canada"
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Degree Level
                  </label>
                  <select
                    value={newDegree}
                    onChange={(e) => setNewDegree(e.target.value as DegreeLevel)}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    <option value="Undergraduate">Undergraduate</option>
                    <option value="Master's">Master&apos;s</option>
                    <option value="PhD">PhD</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Field of Study
                  </label>
                  <select
                    value={newField}
                    onChange={(e) => setNewField(e.target.value as FieldOfStudy)}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    <option value="Computer Science & Engineering">
                      Computer Science &amp; Engineering
                    </option>
                    <option value="STEM & Research">STEM &amp; Research</option>
                    <option value="Business & Economics">Business &amp; Economics</option>
                    <option value="Public Policy & Arts">Public Policy &amp; Arts</option>
                    <option value="All Fields">All Fields</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Funding Type
                  </label>
                  <select
                    value={newFunding}
                    onChange={(e) => setNewFunding(e.target.value as FundingType)}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    <option value="Full Tuition + Stipend">Full Tuition + Stipend</option>
                    <option value="Partial Tuition">Partial Tuition</option>
                    <option value="Research Grant">Research Grant</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Estimated Amount (USD)
                  </label>
                  <input
                    type="number"
                    min={100}
                    required
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm font-mono focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Deadline</label>
                  <input
                    type="date"
                    required
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm font-mono focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Official Portal URL
                  </label>
                  <input
                    type="url"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Required Documents (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={newDocsRaw}
                    onChange={(e) => setNewDocsRaw(e.target.value)}
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Eligibility Notes
                  </label>
                  <textarea
                    rows={2}
                    value={newSummary}
                    onChange={(e) => setNewSummary(e.target.value)}
                    placeholder="Key GPA, residency, or work experience criteria..."
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                >
                  Save to Directory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
