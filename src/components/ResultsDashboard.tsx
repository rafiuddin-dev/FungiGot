import { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ExternalLink,
  BookOpen,
  Trees,
  Microscope,
  Layers,
} from 'lucide-react';
import { IdentificationReport, SpeciesCandidate } from '../types/fungi';
import { SafetyBanner } from './SafetyBanner';
import { DistributionMap } from './DistributionMap';

type ReportTab = 'overview' | 'lookalikes' | 'media_map';

interface ResultsDashboardProps {
  report: IdentificationReport;
  userPhotoPreview?: string | null;
  isDark?: boolean;
}

export function ResultsDashboard({
  report,
  userPhotoPreview,
  isDark = false,
}: ResultsDashboardProps) {
  const [selectedRankIndex, setSelectedRankIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<ReportTab>('overview');

  const matches = report.top_matches;
  const activeCandidate: SpeciesCandidate | undefined =
    matches[selectedRankIndex] || matches[0];

  const confidenceColorClass = (level: SpeciesCandidate['confidence_level']) => {
    if (level === 'High') return 'text-[#1E563F] dark:text-[#68D391]';
    if (level === 'Medium') return 'text-[#B45309] dark:text-[#FBBF24]';
    return 'text-[#991B1B] dark:text-[#FCA5A5]';
  };

  return (
    <section
      aria-label="Mycological Identification Report"
      className="space-y-6 mt-8"
    >
      {/* 1. Mandatory Non-Dismissible Safety Banner */}
      <SafetyBanner message={report.safety_disclaimer} />

      {/* 2. Missing Features Advisory */}
      {report.missing_features_needed.length > 0 && (
        <div className="bg-[#FFFBEB] dark:bg-[#261C0E] border border-[#D97706]/30 dark:border-[#FBBF24]/35 rounded-xl p-4 sm:p-5 transition-colors">
          <div className="flex items-start gap-3">
            <Camera
              className="w-5 h-5 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-sm font-semibold text-[#78350F] dark:text-[#FCD34D]">
                Additional Photo Angles Recommended for Higher Certainty
              </h3>
              <ul className="mt-1.5 space-y-1 text-sm text-[#78350F] dark:text-[#FDE68A] list-disc list-inside">
                {report.missing_features_needed.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 3. Candidate Ranking Strip (Click any candidate to inspect) */}
      {matches.length > 0 && activeCandidate && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-mono text-[#4E5A53] dark:text-[#A1B0A8]">
                Ranked Species Candidates · Select a match to explore details
              </p>
              <h2 className="text-2xl font-semibold text-[#1B221E] dark:text-[#EDF2EF] mt-0.5">
                Identification Results
              </h2>
            </div>
            <p className="text-xs font-mono tabular-nums text-[#4E5A53] dark:text-[#A1B0A8]">
              Analyzed {new Date(report.analyzed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {matches.map((cand, idx) => {
              const isSelected = idx === selectedRankIndex;
              return (
                <button
                  key={`${cand.scientific_name}-${idx}`}
                  type="button"
                  onClick={() => setSelectedRankIndex(idx)}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    isSelected
                      ? 'bg-[#1E563F] dark:bg-[#226B4B] text-white border-[#1E563F] dark:border-[#38A169]'
                      : 'bg-white dark:bg-[#161D1A] text-[#1B221E] dark:text-[#EDF2EF] border-[#D8DDD6] dark:border-[#2B3732] hover:border-[#1E563F] dark:hover:border-[#38A169]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                    <span className={isSelected ? 'text-white/80' : 'text-[#4E5A53] dark:text-[#A1B0A8]'}>
                      Match #{cand.rank || idx + 1} · {cand.confidence_level}
                    </span>
                    <span className="font-semibold text-sm">
                      {cand.confidence_percentage}%
                    </span>
                  </div>
                  <p className="text-base font-semibold mt-1.5 truncate">
                    {cand.common_name}
                  </p>
                  <p
                    className={`text-xs italic truncate mt-0.5 ${
                      isSelected ? 'text-white/85' : 'text-[#4E5A53] dark:text-[#A1B0A8]'
                    }`}
                  >
                    {cand.scientific_name} · {cand.taxonomic_family}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Candidate Dossier Card */}
          <div className="bg-white dark:bg-[#161D1A] border border-[#D8DDD6] dark:border-[#2B3732] rounded-xl overflow-hidden transition-colors">
            {/* Header Summary */}
            <div className="p-5 sm:p-7 border-b border-[#E5E8E3] dark:border-[#25302B] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#4E5A53] dark:text-[#A1B0A8]">
                  <span>Family {activeCandidate.taxonomic_family}</span>
                  <span aria-hidden="true">·</span>
                  <span className={`font-semibold ${confidenceColorClass(activeCandidate.confidence_level)}`}>
                    {activeCandidate.confidence_percentage}% ({activeCandidate.confidence_level} Confidence)
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
                  {activeCandidate.common_name}{' '}
                  <span className="font-display italic font-medium text-[#1E563F] dark:text-[#68D391]">
                    ({activeCandidate.scientific_name})
                  </span>
                </h3>

                {activeCandidate.gbif?.lineage && (
                  <p className="text-xs font-mono text-[#4E5A53] dark:text-[#A1B0A8]">
                    {[
                      activeCandidate.gbif.lineage.kingdom,
                      activeCandidate.gbif.lineage.phylum,
                      activeCandidate.gbif.lineage.className,
                      activeCandidate.gbif.lineage.order,
                      activeCandidate.gbif.lineage.family,
                      activeCandidate.gbif.lineage.genus,
                    ]
                      .filter(Boolean)
                      .join(' › ')}
                  </p>
                )}
              </div>

              {/* Tab Switcher inside Dossier */}
              <div className="flex items-center gap-1 p-1 bg-[#EFF1EC] dark:bg-[#1E2723] rounded-lg self-start lg:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    activeTab === 'overview'
                      ? 'bg-white dark:bg-[#161D1A] text-[#1B221E] dark:text-[#EDF2EF] shadow-xs'
                      : 'text-[#4E5A53] dark:text-[#A1B0A8] hover:text-[#1B221E] dark:hover:text-[#EDF2EF]'
                  }`}
                >
                  Traits &amp; Ecology
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('lookalikes')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    activeTab === 'lookalikes'
                      ? 'bg-white dark:bg-[#161D1A] text-[#1B221E] dark:text-[#EDF2EF] shadow-xs'
                      : 'text-[#4E5A53] dark:text-[#A1B0A8] hover:text-[#1B221E] dark:hover:text-[#EDF2EF]'
                  }`}
                >
                  Toxic Look-Alikes ({activeCandidate.look_alikes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('media_map')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    activeTab === 'media_map'
                      ? 'bg-white dark:bg-[#161D1A] text-[#1B221E] dark:text-[#EDF2EF] shadow-xs'
                      : 'text-[#4E5A53] dark:text-[#A1B0A8] hover:text-[#1B221E] dark:hover:text-[#EDF2EF]'
                  }`}
                >
                  Photos &amp; Map
                </button>
              </div>
            </div>

            {/* Tab 1: Overview, Visual Traits & Morphology */}
            {activeTab === 'overview' && (
              <div className="p-5 sm:p-7 space-y-7">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Matched Visual Traits */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
                      <CheckCircle2
                        className="w-4 h-4 text-[#1E563F] dark:text-[#68D391]"
                        aria-hidden="true"
                      />
                      <h4>Visual Traits Matched in Your Photos</h4>
                    </div>
                    <ul className="space-y-2.5 text-sm text-[#36403A] dark:text-[#CBD5CE]">
                      {activeCandidate.morphological_evidence.map((trait, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="font-mono text-xs text-[#1E563F] dark:text-[#68D391] mt-0.5 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          <span>{trait}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Ecology, Decay Role & Spore Print */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
                      <Trees
                        className="w-4 h-4 text-[#1E563F] dark:text-[#68D391]"
                        aria-hidden="true"
                      />
                      <h4>Ecology &amp; Wood-Decay Role</h4>
                    </div>
                    <div className="border border-[#D8DDD6] dark:border-[#2B3732] rounded-lg p-4 bg-[#FAFAF8] dark:bg-[#131917] space-y-3">
                      <div>
                        <p className="text-xs font-mono text-[#4E5A53] dark:text-[#A1B0A8]">
                          Trophic / Decay Role
                        </p>
                        <p className="text-sm font-semibold text-[#1B221E] dark:text-[#EDF2EF] mt-0.5">
                          {activeCandidate.wood_decay_role}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-mono text-[#4E5A53] dark:text-[#A1B0A8]">
                          Habitat &amp; Substrate
                        </p>
                        <p className="text-sm text-[#36403A] dark:text-[#CBD5CE] mt-0.5 leading-relaxed">
                          {activeCandidate.ecology_and_substrate}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-[#E5E8E3] dark:border-[#25302B] flex items-center justify-between text-xs">
                        <span className="font-mono text-[#4E5A53] dark:text-[#A1B0A8]">
                          Expected Spore Print:
                        </span>
                        <span className="font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
                          {activeCandidate.spore_print_color || 'Verify via spore deposit'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Specimen Morphological Breakdown Table */}
                <div className="pt-6 border-t border-[#E5E8E3] dark:border-[#25302B]">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#1B221E] dark:text-[#EDF2EF] mb-3">
                    <Layers
                      className="w-4 h-4 text-[#1E563F] dark:text-[#68D391]"
                      aria-hidden="true"
                    />
                    <h4>Full Specimen Morphological Breakdown</h4>
                  </div>
                  <p className="text-sm text-[#36403A] dark:text-[#CBD5CE] mb-4 leading-relaxed">
                    {report.specimen_summary}
                  </p>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="p-3.5 rounded-lg bg-[#FAFAF8] dark:bg-[#131917] border border-[#E5E8E3] dark:border-[#25302B]">
                      <dt className="text-xs font-mono font-semibold text-[#1E563F] dark:text-[#68D391] mb-1">
                        Pileus (Cap)
                      </dt>
                      <dd className="text-xs text-[#36403A] dark:text-[#CBD5CE] leading-relaxed">
                        {report.morphological_analysis.pileus}
                      </dd>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#FAFAF8] dark:bg-[#131917] border border-[#E5E8E3] dark:border-[#25302B]">
                      <dt className="text-xs font-mono font-semibold text-[#1E563F] dark:text-[#68D391] mb-1">
                        Hymenophore
                      </dt>
                      <dd className="text-xs text-[#36403A] dark:text-[#CBD5CE] leading-relaxed">
                        {report.morphological_analysis.hymenophore}
                      </dd>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#FAFAF8] dark:bg-[#131917] border border-[#E5E8E3] dark:border-[#25302B]">
                      <dt className="text-xs font-mono font-semibold text-[#1E563F] dark:text-[#68D391] mb-1">
                        Stipe &amp; Veil
                      </dt>
                      <dd className="text-xs text-[#36403A] dark:text-[#CBD5CE] leading-relaxed">
                        {report.morphological_analysis.stipe}
                      </dd>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#FAFAF8] dark:bg-[#131917] border border-[#E5E8E3] dark:border-[#25302B]">
                      <dt className="text-xs font-mono font-semibold text-[#1E563F] dark:text-[#68D391] mb-1">
                        Growth Habit
                      </dt>
                      <dd className="text-xs text-[#36403A] dark:text-[#CBD5CE] leading-relaxed">
                        {report.morphological_analysis.growth_habit}
                      </dd>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#FAFAF8] dark:bg-[#131917] border border-[#E5E8E3] dark:border-[#25302B]">
                      <dt className="text-xs font-mono font-semibold text-[#1E563F] dark:text-[#68D391] mb-1">
                        Substrate &amp; Decay
                      </dt>
                      <dd className="text-xs text-[#36403A] dark:text-[#CBD5CE] leading-relaxed">
                        {report.morphological_analysis.substrate_and_wood_decay}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}

            {/* Tab 2: Dangerous & Morphological Look-Alikes */}
            {activeTab === 'lookalikes' && (
              <div className="p-5 sm:p-7 space-y-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    className="w-4 h-4 text-[#991B1B] dark:text-[#FCA5A5]"
                    aria-hidden="true"
                  />
                  <h4 className="text-base font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
                    Side-by-Side Look-Alike Warnings for {activeCandidate.common_name}
                  </h4>
                </div>
                <p className="text-xs text-[#4E5A53] dark:text-[#A1B0A8]">
                  Check every listed field difference before drawing any conclusion about this specimen.
                </p>

                {activeCandidate.look_alikes.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {activeCandidate.look_alikes.map((look, idx) => (
                      <div
                        key={`${look.scientific_name}-${idx}`}
                        className="border border-[#D8DDD6] dark:border-[#2B3732] rounded-xl p-4 bg-[#FAFAF8] dark:bg-[#131917] space-y-2.5"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-sm font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
                            {look.common_name}{' '}
                            <span className="italic font-normal text-[#4E5A53] dark:text-[#A1B0A8]">
                              ({look.scientific_name})
                            </span>
                          </p>
                          <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#991B1B] dark:text-[#FCA5A5]">
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                            {look.toxicity_risk}
                          </span>
                        </div>
                        <p className="text-sm text-[#36403A] dark:text-[#CBD5CE] leading-relaxed">
                          {look.distinguishing_features}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#4E5A53] dark:text-[#A1B0A8]">
                    No critical look-alikes listed; still verify spore print color and hymenophore structure.
                  </p>
                )}
              </div>
            )}

            {/* Tab 3: Verified Reference Photos, GBIF Map & External Databases */}
            {activeTab === 'media_map' && (
              <div className="p-5 sm:p-7 space-y-7">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                  {/* Side-by-side User Photo + iNaturalist Reference Gallery */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
                        <Microscope
                          className="w-4 h-4 text-[#1E563F] dark:text-[#68D391]"
                          aria-hidden="true"
                        />
                        <h4>Visual Comparison (Your Photo vs. iNaturalist)</h4>
                      </div>
                      {activeCandidate.inaturalist?.inatUrl && (
                        <a
                          href={activeCandidate.inaturalist.inatUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#1E563F] dark:text-[#68D391] hover:underline whitespace-nowrap"
                        >
                          iNaturalist ({activeCandidate.inaturalist.observationsCount.toLocaleString()})
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {userPhotoPreview && (
                        <figure className="border-2 border-[#1E563F] dark:border-[#38A169] rounded-lg overflow-hidden bg-[#EFF1EC] dark:bg-[#1E2723]">
                          <img
                            src={userPhotoPreview}
                            alt="Your uploaded specimen"
                            className="w-full h-36 object-cover"
                          />
                          <figcaption className="px-2.5 py-1.5 text-[10px] font-mono font-semibold text-[#1E563F] dark:text-[#68D391] bg-white dark:bg-[#161D1A]">
                            Your Submitted Photo
                          </figcaption>
                        </figure>
                      )}

                      {activeCandidate.inaturalist?.photos
                        .slice(0, userPhotoPreview ? 3 : 4)
                        .map((photo, idx) => (
                          <figure
                            key={idx}
                            className="border border-[#D8DDD6] dark:border-[#2B3732] rounded-lg overflow-hidden bg-[#EFF1EC] dark:bg-[#1E2723]"
                          >
                            <img
                              src={photo.url}
                              alt={`Verified reference of ${activeCandidate.scientific_name}`}
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                              className="w-full h-36 object-cover"
                            />
                            <figcaption className="px-2.5 py-1.5 text-[10px] text-[#4E5A53] dark:text-[#A1B0A8] bg-white dark:bg-[#161D1A] truncate">
                              {photo.attribution}
                            </figcaption>
                          </figure>
                        ))}
                    </div>

                    {activeCandidate.inaturalist?.wikipediaSummary && (
                      <p className="text-xs text-[#4E5A53] dark:text-[#A1B0A8] leading-relaxed pt-1">
                        {activeCandidate.inaturalist.wikipediaSummary.slice(0, 320)}
                        {activeCandidate.inaturalist.wikipediaSummary.length > 320 ? '…' : ''}
                      </p>
                    )}
                  </div>

                  {/* Live GBIF Map */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
                      Biogeographic Occurrence Map
                    </h4>
                    <DistributionMap
                      gbif={activeCandidate.gbif}
                      speciesName={activeCandidate.scientific_name}
                      isDark={isDark}
                    />
                  </div>
                </div>

                {/* External Mycological Database Links */}
                <div className="pt-6 border-t border-[#E5E8E3] dark:border-[#25302B]">
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen
                      className="w-4 h-4 text-[#1E563F] dark:text-[#68D391]"
                      aria-hidden="true"
                    />
                    <h4 className="text-sm font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
                      Cross-Reference Species Records
                    </h4>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                    {activeCandidate.reference_links.map((refLink) => (
                      <a
                        key={refLink.name}
                        href={refLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-col justify-between p-3 rounded-lg border border-[#D8DDD6] dark:border-[#2B3732] bg-[#FAFAF8] dark:bg-[#131917] hover:border-[#1E563F] dark:hover:border-[#38A169] transition-colors"
                      >
                        <span className="text-[10px] font-mono text-[#4E5A53] dark:text-[#A1B0A8]">
                          {refLink.category}
                        </span>
                        <span className="inline-flex items-center justify-between gap-1 text-xs font-semibold text-[#1B221E] dark:text-[#EDF2EF] mt-1">
                          <span className="truncate">{refLink.name}</span>
                          <ExternalLink
                            className="w-3 h-3 text-[#1E563F] dark:text-[#68D391] shrink-0"
                            aria-hidden="true"
                          />
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
