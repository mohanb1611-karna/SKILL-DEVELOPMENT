export type DegreeLevel = 'Undergraduate' | "Master's" | 'PhD' | 'All Levels';

export type FieldOfStudy =
  | 'Computer Science & Engineering'
  | 'STEM & Research'
  | 'Business & Economics'
  | 'Public Policy & Arts'
  | 'All Fields';

export type FundingType = 'Full Tuition + Stipend' | 'Partial Tuition' | 'Research Grant';

export interface Scholarship {
  id: string;
  title: string;
  provider: string;
  country: string;
  degreeLevel: DegreeLevel;
  field: FieldOfStudy;
  fundingType: FundingType;
  amountUsd: number;
  deadline: string;
  eligibilitySummary: string;
  requiredDocuments: string[];
  officialUrl: string;
  isCustom?: boolean;
}

export type ApplicationStatus = 'Interested' | 'In Progress' | 'Submitted';

export interface SavedScholarshipEntry {
  scholarshipId: string;
  status: ApplicationStatus;
  completedDocs: string[];
  notes: string;
  updatedAt: string;
}

export interface SoftwareRequirement {
  id: string;
  category: string;
  name: string;
  description: string;
  required: boolean;
  options?: string[];
  selectedOption?: string;
  checked: boolean;
  notes: string;
}

export interface HardwareRequirement {
  id: string;
  name: string;
  specification: string;
  recommendation: string;
  checked: boolean;
  autoCheckKey?: 'device' | 'memory' | 'network' | 'storage';
}

export interface ArchitectureTier {
  id: 'frontend' | 'backend' | 'database';
  title: string;
  stackLabel: string;
  summary: string;
  responsibilities: string[];
  sampleEndpointsOrSchema: string[];
}

export interface DevelopmentSubtask {
  id: string;
  label: string;
  done: boolean;
}

export interface DevelopmentStep {
  id: string;
  stepNumber: number;
  title: string;
  phase: 'Discovery' | 'Design' | 'Engineering' | 'Launch';
  summary: string;
  deliverable: string;
  subtasks: DevelopmentSubtask[];
  notes: string;
}

export type WorkspaceSection =
  | 'finder'
  | 'applications'
  | 'checklist'
  | 'requirements'
  | 'architecture';
