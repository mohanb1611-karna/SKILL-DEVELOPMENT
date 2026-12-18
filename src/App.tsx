import { useState } from 'react';
import {
  BookmarkCheck,
  CheckSquare,
  Compass,
  Cpu,
  Download,
  Layers,
  Menu,
  X,
} from 'lucide-react';
import { ApplicationsView } from './components/ApplicationsView';
import { ArchitectureView } from './components/ArchitectureView';
import { ChecklistView } from './components/ChecklistView';
import { RequirementsView } from './components/RequirementsView';
import { ScholarshipFinderView } from './components/ScholarshipFinderView';
import {
  INITIAL_DEVELOPMENT_STEPS,
  INITIAL_HARDWARE_REQUIREMENTS,
  INITIAL_SCHOLARSHIPS,
  INITIAL_SOFTWARE_REQUIREMENTS,
} from './data/initialData';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  ApplicationStatus,
  DevelopmentStep,
  HardwareRequirement,
  SavedScholarshipEntry,
  Scholarship,
  SoftwareRequirement,
  WorkspaceSection,
} from './types';
import { buildChecklistMarkdown, downloadTextFile } from './utils/exportChecklist';

const INITIAL_SAVED_ENTRIES: SavedScholarshipEntry[] = [
  {
    scholarshipId: 'sch-fulbright',
    status: 'In Progress',
    completedDocs: ['Official Academic Transcripts', 'Statement of Purpose'],
    notes: 'Confirm two academic recommenders and one supervisor reference by January.',
    updatedAt: '2026-12-17',
  },
  {
    scholarshipId: 'sch-erasmus',
    status: 'Interested',
    completedDocs: ['Passport Copy'],
    notes: 'Shortlist three joint master consortia in Distributed Systems and Data Science.',
    updatedAt: '2026-12-17',
  },
];

const SECTION_BREADCRUMBS: Record<WorkspaceSection, string> = {
  finder: 'Scholarships / Finder Directory',
  applications: 'Scholarships / Saved Applications',
  checklist: 'Project Blueprint / Development Steps',
  requirements: 'Project Blueprint / Software & Hardware',
  architecture: 'Project Blueprint / Web Architecture',
};

export default function App() {
  const [activeSection, setActiveSection] = useLocalStorage<WorkspaceSection>(
    'ss_active_section',
    'checklist',
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [scholarships, setScholarships] = useLocalStorage<Scholarship[]>(
    'ss_scholarships_v1',
    INITIAL_SCHOLARSHIPS,
  );
  const [savedEntries, setSavedEntries] = useLocalStorage<SavedScholarshipEntry[]>(
    'ss_saved_entries_v1',
    INITIAL_SAVED_ENTRIES,
  );
  const [steps, setSteps] = useLocalStorage<DevelopmentStep[]>(
    'ss_dev_steps_v1',
    INITIAL_DEVELOPMENT_STEPS,
  );
  const [software, setSoftware] = useLocalStorage<SoftwareRequirement[]>(
    'ss_software_v1',
    INITIAL_SOFTWARE_REQUIREMENTS,
  );
  const [hardware, setHardware] = useLocalStorage<HardwareRequirement[]>(
    'ss_hardware_v1',
    INITIAL_HARDWARE_REQUIREMENTS,
  );

  // Development Steps Handlers
  function handleToggleSubtask(stepId: string, subtaskId: string) {
    setSteps((prev) =>
      prev.map((step) =>
        step.id !== stepId
          ? step
          : {
              ...step,
              subtasks: step.subtasks.map((sub) =>
                sub.id === subtaskId ? { ...sub, done: !sub.done } : sub,
              ),
            },
      ),
    );
  }

  function handleToggleAllSubtasks(stepId: string) {
    setSteps((prev) =>
      prev.map((step) => {
        if (step.id !== stepId) return step;
        const allDone = step.subtasks.every((sub) => sub.done);
        return {
          ...step,
          subtasks: step.subtasks.map((sub) => ({ ...sub, done: !allDone })),
        };
      }),
    );
  }

  function handleUpdateStepNote(stepId: string, note: string) {
    setSteps((prev) =>
      prev.map((step) => (step.id === stepId ? { ...step, notes: note } : step)),
    );
  }

  function handleResetChecklist() {
    setSteps(INITIAL_DEVELOPMENT_STEPS);
    setSoftware(INITIAL_SOFTWARE_REQUIREMENTS);
    setHardware(INITIAL_HARDWARE_REQUIREMENTS);
  }

  // Software & Hardware Handlers
  function handleToggleSoftware(id: string) {
    setSoftware((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)),
    );
  }

  function handleSelectSoftwareOption(id: string, option: string) {
    setSoftware((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, selectedOption: option, checked: true } : item,
      ),
    );
  }

  function handleUpdateSoftwareNote(id: string, notes: string) {
    setSoftware((prev) =>
      prev.map((item) => (item.id === id ? { ...item, notes } : item)),
    );
  }

  function handleToggleHardware(id: string) {
    setHardware((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)),
    );
  }

  // Scholarship & Application Handlers
  function handleToggleSaveScholarship(scholarship: Scholarship) {
    setSavedEntries((prev) => {
      const exists = prev.some((e) => e.scholarshipId === scholarship.id);
      if (exists) {
        return prev.filter((e) => e.scholarshipId !== scholarship.id);
      }
      return [
        ...prev,
        {
          scholarshipId: scholarship.id,
          status: 'Interested',
          completedDocs: [],
          notes: '',
          updatedAt: new Date().toISOString().slice(0, 10),
        },
      ];
    });
  }

  function handleToggleDocCheck(scholarship: Scholarship, docLabel: string) {
    setSavedEntries((prev) => {
      const existing = prev.find((e) => e.scholarshipId === scholarship.id);
      const today = new Date().toISOString().slice(0, 10);
      if (!existing) {
        return [
          ...prev,
          {
            scholarshipId: scholarship.id,
            status: 'In Progress',
            completedDocs: [docLabel],
            notes: '',
            updatedAt: today,
          },
        ];
      }

      const hasDoc = existing.completedDocs.includes(docLabel);
      const nextDocs = hasDoc
        ? existing.completedDocs.filter((d) => d !== docLabel)
        : [...existing.completedDocs, docLabel];

      return prev.map((e) =>
        e.scholarshipId === scholarship.id
          ? { ...e, completedDocs: nextDocs, updatedAt: today }
          : e,
      );
    });
  }

  function handleUpdateApplicationStatus(scholarshipId: string, status: ApplicationStatus) {
    setSavedEntries((prev) =>
      prev.map((e) =>
        e.scholarshipId === scholarshipId
          ? { ...e, status, updatedAt: new Date().toISOString().slice(0, 10) }
          : e,
      ),
    );
  }

  function handleUpdateApplicationNotes(scholarshipId: string, notes: string) {
    setSavedEntries((prev) =>
      prev.map((e) =>
        e.scholarshipId === scholarshipId
          ? { ...e, notes, updatedAt: new Date().toISOString().slice(0, 10) }
          : e,
      ),
    );
  }

  function handleRemoveSaved(scholarshipId: string) {
    setSavedEntries((prev) => prev.filter((e) => e.scholarshipId !== scholarshipId));
  }

  function handleAddCustomScholarship(newItem: Omit<Scholarship, 'id' | 'isCustom'>) {
    const id = `sch-custom-${Date.now()}`;
    const created: Scholarship = { ...newItem, id, isCustom: true };
    setScholarships((prev) => [created, ...prev]);
    setSavedEntries((prev) => [
      ...prev,
      {
        scholarshipId: id,
        status: 'Interested',
        completedDocs: [],
        notes: '',
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    ]);
  }

  function handleExportMarkdown() {
    const md = buildChecklistMarkdown({
      steps,
      software,
      hardware,
      scholarships,
      savedEntries,
    });
    downloadTextFile('scholarship-finder-checklist.md', md);
  }

  const totalSubtasks = steps.reduce((sum, s) => sum + s.subtasks.length, 0);
  const doneSubtasks = steps.reduce(
    (sum, s) => sum + s.subtasks.filter((t) => t.done).length,
    0,
  );
  const readyReqs =
    software.filter((s) => s.checked).length + hardware.filter((h) => h.checked).length;
  const totalReqs = software.length + hardware.length;

  function navigate(section: WorkspaceSection) {
    setActiveSection(section);
    setMobileNavOpen(false);
  }

  const navItems: {
    group: string;
    items: {
      id: WorkspaceSection;
      label: string;
      icon: typeof CheckSquare;
      metric: string;
    }[];
  }[] = [
    {
      group: 'Project Checklist',
      items: [
        {
          id: 'checklist',
          label: 'Development Steps',
          icon: CheckSquare,
          metric: `${doneSubtasks}/${totalSubtasks}`,
        },
        {
          id: 'requirements',
          label: 'Software & Hardware',
          icon: Cpu,
          metric: `${readyReqs}/${totalReqs}`,
        },
        {
          id: 'architecture',
          label: 'Web Architecture',
          icon: Layers,
          metric: '3 tiers',
        },
      ],
    },
    {
      group: 'Scholarship Workspace',
      items: [
        {
          id: 'finder',
          label: 'Scholarship Finder',
          icon: Compass,
          metric: `${scholarships.length}`,
        },
        {
          id: 'applications',
          label: 'Saved Applications',
          icon: BookmarkCheck,
          metric: `${savedEntries.length}`,
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] lg:shrink-0 lg:flex-col border-r border-slate-200 bg-white">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            ScholarStack
          </span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-7 overflow-y-auto" aria-label="Workspace navigation">
          {navItems.map((section) => (
            <div key={section.group}>
              <div className="px-2.5 text-xs font-semibold text-slate-500 mb-2">
                {section.group}
              </div>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-blue-50 text-blue-800'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-blue-700' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                        {item.metric}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500">
          Progress saves automatically in your browser.
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-[260px] max-w-[85vw] bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="text-lg font-bold tracking-tight text-slate-900">
                ScholarStack
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 px-4 py-6 space-y-7 overflow-y-auto">
              {navItems.map((section) => (
                <div key={section.group}>
                  <div className="px-2.5 text-xs font-semibold text-slate-500 mb-2">
                    {section.group}
                  </div>
                  <div className="space-y-1">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeSection === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => navigate(item.id)}
                          className={`w-full flex items-center justify-between gap-3 px-2.5 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-blue-50 text-blue-800'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                active ? 'text-blue-700' : 'text-slate-400'
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                            {item.metric}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-md text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-sm font-medium text-slate-600 truncate">
              {SECTION_BREADCRUMBS[activeSection]}
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportMarkdown}
            className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Export Checklist
          </button>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-8 max-w-[1200px] w-full mx-auto">
          {activeSection === 'checklist' && (
            <ChecklistView
              steps={steps}
              onToggleSubtask={handleToggleSubtask}
              onToggleAllSubtasks={handleToggleAllSubtasks}
              onUpdateNote={handleUpdateStepNote}
              onResetChecklist={handleResetChecklist}
            />
          )}

          {activeSection === 'requirements' && (
            <RequirementsView
              software={software}
              hardware={hardware}
              onToggleSoftware={handleToggleSoftware}
              onSelectSoftwareOption={handleSelectSoftwareOption}
              onUpdateSoftwareNote={handleUpdateSoftwareNote}
              onToggleHardware={handleToggleHardware}
            />
          )}

          {activeSection === 'architecture' && <ArchitectureView software={software} />}

          {activeSection === 'finder' && (
            <ScholarshipFinderView
              scholarships={scholarships}
              savedEntries={savedEntries}
              onToggleSave={handleToggleSaveScholarship}
              onToggleDocCheck={handleToggleDocCheck}
              onAddCustomScholarship={handleAddCustomScholarship}
            />
          )}

          {activeSection === 'applications' && (
            <ApplicationsView
              scholarships={scholarships}
              savedEntries={savedEntries}
              onUpdateStatus={handleUpdateApplicationStatus}
              onToggleDocCheck={handleToggleDocCheck}
              onUpdateNotes={handleUpdateApplicationNotes}
              onRemoveSaved={handleRemoveSaved}
              onNavigateToFinder={() => navigate('finder')}
            />
          )}
        </main>
      </div>
    </div>
  );
}
