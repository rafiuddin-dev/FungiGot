export type PhotoSlotId = 'cap' | 'underside' | 'stipe_base' | 'habitat';

export interface SpecimenPhotoInput {
  slot: PhotoSlotId;
  label: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  data: string; // raw base64 without data URL prefix
  previewUrl: string;
}

export interface SpecimenContextInput {
  location: string;
  season: string;
  substrate: string;
  bruisingNotes: string;
}

export interface MorphologicalAnalysis {
  pileus: string;
  hymenophore: string;
  stipe: string;
  growth_habit: string;
  substrate_and_wood_decay: string;
}

export interface LookAlikeWarning {
  scientific_name: string;
  common_name: string;
  toxicity_risk: string;
  distinguishing_features: string;
}

export interface ReferenceSourceLink {
  name: string;
  url: string;
  category: 'Taxonomy' | 'Field Guide' | 'Society';
}

export interface GbifTaxonData {
  usageKey: number | null;
  canonicalName: string;
  scientificName: string;
  status: string;
  rank: string;
  lineage: {
    kingdom?: string;
    phylum?: string;
    className?: string;
    order?: string;
    family?: string;
    genus?: string;
  };
  occurrenceCount: number;
  topCountries: Array<{ code: string; count: number }>;
  gbifUrl: string | null;
}

export interface InatPhoto {
  url: string;
  attribution: string;
}

export interface InatTaxonData {
  id: number | null;
  preferredCommonName: string | null;
  observationsCount: number;
  wikipediaUrl: string | null;
  wikipediaSummary: string | null;
  photos: InatPhoto[];
  inatUrl: string | null;
}

export interface SpeciesCandidate {
  rank: number;
  scientific_name: string;
  common_name: string;
  taxonomic_family: string;
  confidence_level: 'High' | 'Medium' | 'Low';
  confidence_percentage: number;
  morphological_evidence: string[];
  ecology_and_substrate: string;
  wood_decay_role: string;
  spore_print_color: string;
  look_alikes: LookAlikeWarning[];
  gbif: GbifTaxonData | null;
  inaturalist: InatTaxonData | null;
  reference_links: ReferenceSourceLink[];
}

export interface IdentificationReport {
  specimen_summary: string;
  morphological_analysis: MorphologicalAnalysis;
  top_matches: SpeciesCandidate[];
  missing_features_needed: string[];
  safety_disclaimer: string;
  analyzed_at: string;
}
