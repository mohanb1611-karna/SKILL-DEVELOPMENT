import { useState } from 'react';
import { ArrowRight, Database, Globe, Server } from 'lucide-react';
import { ARCHITECTURE_TIERS } from '../data/initialData';
import { ArchitectureTier, SoftwareRequirement } from '../types';

interface ArchitectureViewProps {
  software: SoftwareRequirement[];
}

export function ArchitectureView({ software }: ArchitectureViewProps) {
  const [selectedTierId, setSelectedTierId] = useState<ArchitectureTier['id']>('frontend');
  const [queryDegree, setQueryDegree] = useState("Master's");
  const [queryField, setQueryField] = useState('Computer Science & Engineering');

  const selectedFrontend =
    software.find((s) => s.id === 'sw-frontend-fw')?.selectedOption || 'React.js';
  const selectedBackend =
    software.find((s) => s.id === 'sw-backend')?.selectedOption || 'Node.js';
  const selectedDatabase =
    software.find((s) => s.id === 'sw-database')?.selectedOption || 'PostgreSQL';

  const activeTier =
    ARCHITECTURE_TIERS.find((t) => t.id === selectedTierId) ?? ARCHITECTURE_TIERS[0];

  const dynamicStackLabel = (tier: ArchitectureTier) => {
    if (tier.id === 'frontend') return `HTML + CSS + JavaScript (${selectedFrontend})`;
    if (tier.id === 'backend') return `${selectedBackend} API Server`;
    return `${selectedDatabase} Data Store`;
  };

  const getTierIcon = (id: ArchitectureTier['id']) => {
    if (id === 'frontend') return Globe;
    if (id === 'backend') return Server;
    return Database;
  };

  const generatedSqlOrQuery =
    selectedDatabase === 'MongoDB'
      ? `db.scholarships.find({\n  degreeLevel: "${queryDegree}",\n  field: { $in: ["${queryField}", "All Fields"] }\n}).sort({ deadline: 1 });`
      : `SELECT id, title, provider, amount_usd, deadline\nFROM scholarships\nWHERE degree_level = '${queryDegree}'\n  AND (field = '${queryField}' OR field = 'All Fields')\nORDER BY deadline ASC;`;

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6 max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Main Components of a Web Application
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Inspect how the Frontend, Backend, and Database collaborate when a student searches for
          matching scholarships. Selections reflect your stack choices in Requirements.
        </p>
      </div>

      {/* 3-Tier Interactive Diagram */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        {ARCHITECTURE_TIERS.map((tier, idx) => {
          const Icon = getTierIcon(tier.id);
          const isSelected = selectedTierId === tier.id;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => setSelectedTierId(tier.id)}
              className={`text-left bg-white rounded-lg p-6 border transition-colors flex flex-col justify-between ${
                isSelected
                  ? 'border-blue-700 ring-1 ring-blue-700'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-medium text-slate-500">
                    Tier 0{idx + 1}
                  </span>
                  <Icon
                    className={`h-5 w-5 ${isSelected ? 'text-blue-700' : 'text-slate-400'}`}
                  />
                </div>
                <h2 className="mt-3 text-lg font-semibold text-slate-900">{tier.title}</h2>
                <div className="mt-1 text-xs font-mono text-blue-700">
                  {dynamicStackLabel(tier)}
                </div>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">{tier.summary}</p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-700">
                <span>{isSelected ? 'Inspecting component' : 'Click to inspect'}</span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Component Detail */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="text-xs font-medium text-slate-500">Selected Layer Responsibilities</div>
          <h3 className="mt-1 text-lg font-semibold text-slate-900">
            {activeTier.title} — {dynamicStackLabel(activeTier)}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
            {activeTier.responsibilities.map((resp) => (
              <li key={resp} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-sm bg-blue-700 shrink-0" />
                <span>{resp}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="text-xs font-medium text-slate-500">Interfaces &amp; Contracts</div>
          <div className="mt-3 bg-slate-900 text-slate-100 rounded-md p-4 font-mono text-xs leading-relaxed space-y-2">
            {activeTier.sampleEndpointsOrSchema.map((line) => (
              <div key={line} className="text-slate-200">
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Request Flow Simulator */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              End-to-End Request Flow Preview
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Adjust filter inputs to see how the browser request travels through {selectedBackend}{' '}
              into {selectedDatabase}.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={queryDegree}
              onChange={(e) => setQueryDegree(e.target.value)}
              aria-label="Simulate degree filter"
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              <option value="Undergraduate">Undergraduate</option>
              <option value="Master's">Master&apos;s</option>
              <option value="PhD">PhD</option>
            </select>
            <select
              value={queryField}
              onChange={(e) => setQueryField(e.target.value)}
              aria-label="Simulate field filter"
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              <option value="Computer Science & Engineering">Computer Science &amp; Engineering</option>
              <option value="STEM & Research">STEM &amp; Research</option>
              <option value="Business & Economics">Business &amp; Economics</option>
              <option value="Public Policy & Arts">Public Policy &amp; Arts</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
          <div className="border border-slate-200 rounded-md p-4 bg-slate-50">
            <div className="font-semibold text-slate-900 mb-2">
              1. Frontend Request ({selectedFrontend})
            </div>
            <pre className="font-mono text-slate-700 whitespace-pre-wrap break-all">
{`fetch('/api/scholarships?degree=${encodeURIComponent(queryDegree)}&field=${encodeURIComponent(queryField)}')`}
            </pre>
          </div>

          <div className="border border-slate-200 rounded-md p-4 bg-slate-50">
            <div className="font-semibold text-slate-900 mb-2">
              2. Backend Validation ({selectedBackend})
            </div>
            <pre className="font-mono text-slate-700 whitespace-pre-wrap">
{`validateParams({ degree: "${queryDegree}", field: "${queryField}" })\n-> Forward parameterized query`}
            </pre>
          </div>

          <div className="border border-slate-200 rounded-md p-4 bg-slate-50">
            <div className="font-semibold text-slate-900 mb-2">
              3. Database Execution ({selectedDatabase})
            </div>
            <pre className="font-mono text-slate-700 whitespace-pre-wrap">
              {generatedSqlOrQuery}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
