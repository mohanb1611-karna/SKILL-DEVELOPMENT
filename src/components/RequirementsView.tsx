import { useState } from 'react';
import { Check, Laptop, RefreshCw } from 'lucide-react';
import { HardwareRequirement, SoftwareRequirement } from '../types';

interface RequirementsViewProps {
  software: SoftwareRequirement[];
  hardware: HardwareRequirement[];
  onToggleSoftware: (id: string) => void;
  onSelectSoftwareOption: (id: string, option: string) => void;
  onUpdateSoftwareNote: (id: string, note: string) => void;
  onToggleHardware: (id: string) => void;
}

interface SystemScanResult {
  deviceSummary: string;
  ramSummary: string;
  ramMeetsMin: boolean | null;
  networkOnline: boolean;
  storageSummary: string;
  browserName: string;
  scannedAt: string;
}

export function RequirementsView({
  software,
  hardware,
  onToggleSoftware,
  onSelectSoftwareOption,
  onUpdateSoftwareNote,
  onToggleHardware,
}: RequirementsViewProps) {
  const [scanResult, setScanResult] = useState<SystemScanResult | null>(null);
  const [scanning, setScanning] = useState(false);

  const softwareDoneCount = software.filter((item) => item.checked).length;
  const hardwareDoneCount = hardware.filter((item) => item.checked).length;

  async function runHardwareCheck() {
    setScanning(true);
    try {
      const nav = navigator as Navigator & { deviceMemory?: number };
      const cores = nav.hardwareConcurrency || null;
      const ramGb = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null;
      const online = navigator.onLine;

      let storageSummary = 'Storage estimate unavailable in this browser';
      if (navigator.storage && navigator.storage.estimate) {
        const est = await navigator.storage.estimate();
        if (typeof est.quota === 'number' && typeof est.usage === 'number') {
          const freeGb = ((est.quota - est.usage) / (1024 * 1024 * 1024)).toFixed(1);
          storageSummary = `${freeGb} GB browser quota available`;
        }
      }

      const ua = navigator.userAgent;
      let browserName = 'Web Browser';
      if (ua.includes('Firefox')) browserName = 'Mozilla Firefox';
      else if (ua.includes('Edg')) browserName = 'Microsoft Edge';
      else if (ua.includes('Chrome')) browserName = 'Google Chrome';
      else if (ua.includes('Safari')) browserName = 'Safari';

      const width = window.screen.width;
      const height = window.screen.height;

      setScanResult({
        deviceSummary: `${width}×${height} display${cores ? ` · ${cores} CPU threads` : ''}`,
        ramSummary:
          ramGb !== null
            ? `${ramGb} GB reported (Browser cap 8 GB)`
            : 'Memory API restricted by browser privacy settings',
        ramMeetsMin: ramGb !== null ? ramGb >= 4 : null,
        networkOnline: online,
        storageSummary,
        browserName,
        scannedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    } finally {
      setScanning(false);
    }
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Software &amp; Hardware Requirements
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Select your target stack for the Scholarship Finder web application and verify that
            your development workstation meets minimum runtime requirements.
          </p>
        </div>

        <div className="flex items-center gap-6 text-right shrink-0">
          <div>
            <div className="text-xs font-medium text-slate-500">Software Ready</div>
            <div className="mt-0.5 font-mono text-lg font-semibold text-slate-900 tabular-nums">
              {softwareDoneCount}/{software.length}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
          <div>
            <div className="text-xs font-medium text-slate-500">Hardware Ready</div>
            <div className="mt-0.5 font-mono text-lg font-semibold text-slate-900 tabular-nums">
              {hardwareDoneCount}/{hardware.length}
            </div>
          </div>
        </div>
      </div>

      {/* Section 1: Software Requirements */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">1. Software Requirements</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Core languages, optional frontend framework, backend runtime, database, editor, and
              browser targets.
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          {software.map((item) => (
            <div key={item.id} className="p-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex items-start gap-3.5 max-w-2xl">
                <button
                  type="button"
                  onClick={() => onToggleSoftware(item.id)}
                  aria-label={`Toggle ${item.name} readiness`}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                    item.checked
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-300 bg-white text-transparent hover:border-blue-600'
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                </button>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">{item.name}</span>
                    <span className="text-xs text-slate-500">· {item.category}</span>
                    <span className="text-xs text-slate-500">
                      · {item.required ? 'Required' : 'Optional'}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        item.checked ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      · {item.checked ? 'Configured' : 'Pending'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  <input
                    type="text"
                    value={item.notes}
                    onChange={(e) => onUpdateSoftwareNote(item.id, e.target.value)}
                    aria-label={`${item.name} setup notes`}
                    className="mt-2 w-full rounded border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {item.options && item.options.length > 0 && (
                <div className="lg:text-right shrink-0">
                  <div className="text-xs font-medium text-slate-500 mb-1.5">Selected Stack</div>
                  <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md">
                    {item.options.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => onSelectSoftwareOption(item.id, option)}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                          item.selectedOption === option
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Hardware Requirements */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">2. Hardware Requirements</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verify workstation specifications or run a live browser capability inspection on this
              device.
            </p>
          </div>
          <button
            type="button"
            onClick={runHardwareCheck}
            disabled={scanning}
            className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${scanning ? 'animate-spin' : ''}`} />
            Run Device Check
          </button>
        </div>

        {scanResult && (
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Laptop className="h-4 w-4 text-blue-700" />
                Live Browser &amp; Device Inspection
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                Checked at {scanResult.scannedAt}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
              <div>
                <div className="text-xs text-slate-500">Workstation &amp; Browser</div>
                <div className="mt-1 font-medium text-slate-900">{scanResult.browserName}</div>
                <div className="mt-0.5 font-mono text-xs text-slate-600 tabular-nums">
                  {scanResult.deviceSummary}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">System Memory (RAM)</div>
                <div className="mt-1 font-medium text-slate-900">
                  {scanResult.ramMeetsMin === true
                    ? 'Meets 4 GB Minimum'
                    : scanResult.ramMeetsMin === false
                    ? 'Below 4 GB Minimum'
                    : 'Manual Check Required'}
                </div>
                <div className="mt-0.5 font-mono text-xs text-slate-600 tabular-nums">
                  {scanResult.ramSummary}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Internet Connection</div>
                <div
                  className={`mt-1 font-medium ${
                    scanResult.networkOnline ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {scanResult.networkOnline ? 'Connected (Online)' : 'Offline'}
                </div>
                <div className="mt-0.5 text-xs text-slate-600">
                  Ready for package installs &amp; deployment
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Storage Quota</div>
                <div className="mt-1 font-medium text-slate-900">Local Quota Available</div>
                <div className="mt-0.5 font-mono text-xs text-slate-600 tabular-nums">
                  {scanResult.storageSummary}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hardware.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded-lg p-5 flex items-start gap-3.5"
            >
              <button
                type="button"
                onClick={() => onToggleHardware(item.id)}
                aria-label={`Verify ${item.name}`}
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                  item.checked
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-slate-300 bg-white text-transparent hover:border-blue-600'
                }`}
              >
                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
              </button>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">{item.name}</h3>
                  <span
                    className={`text-xs font-medium ${
                      item.checked ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    · {item.checked ? 'Verified' : 'Unchecked'}
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-700">{item.specification}</p>
                <p className="text-xs text-slate-500 leading-relaxed pt-1">{item.recommendation}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
