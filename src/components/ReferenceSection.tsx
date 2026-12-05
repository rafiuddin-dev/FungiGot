import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { MYCOLOGY_SOURCES } from '../data/mycologyReference';
import { SafetyBanner } from './SafetyBanner';

type ReferenceTab = 'protocol' | 'sources';

export function ReferenceSection() {
  const [activeTab, setActiveTab] = useState<ReferenceTab>('protocol');

  return (
    <div className="space-y-8 mt-10">
      <section
        id="field-protocol"
        className="bg-white dark:bg-[#161D1A] border border-[#D8DDD6] dark:border-[#2B3732] rounded-xl overflow-hidden transition-colors"
      >
        <div
          id="taxonomic-sources"
          className="p-5 sm:p-6 border-b border-[#E5E8E3] dark:border-[#25302B] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <p className="text-xs font-mono text-[#4E5A53] dark:text-[#A1B0A8]">
              Mycological Field Companion
            </p>
            <h2 className="text-xl font-semibold text-[#1B221E] dark:text-[#EDF2EF] mt-0.5">
              Identification Guide &amp; Authoritative Sources
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#EFF1EC] dark:bg-[#1E2723] rounded-lg self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('protocol')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'protocol'
                  ? 'bg-white dark:bg-[#161D1A] text-[#1B221E] dark:text-[#EDF2EF] shadow-xs'
                  : 'text-[#4E5A53] dark:text-[#A1B0A8] hover:text-[#1B221E] dark:hover:text-[#EDF2EF]'
              }`}
            >
              Field Guide Tips
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sources')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'sources'
                  ? 'bg-white dark:bg-[#161D1A] text-[#1B221E] dark:text-[#EDF2EF] shadow-xs'
                  : 'text-[#4E5A53] dark:text-[#A1B0A8] hover:text-[#1B221E] dark:hover:text-[#EDF2EF]'
              }`}
            >
              Reference Databases ({MYCOLOGY_SOURCES.length})
            </button>
          </div>
        </div>

        {activeTab === 'protocol' ? (
          <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
                01. Capture Key Angles
              </h3>
              <p className="text-sm text-[#4E5A53] dark:text-[#A1B0A8] leading-relaxed">
                Top-down photos alone rarely distinguish toxic look-alikes. Include the underside (gills, pores, or teeth) and the stem base to show any ring or volva cup.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
                02. White Rot vs. Brown Rot
              </h3>
              <p className="text-sm text-[#4E5A53] dark:text-[#A1B0A8] leading-relaxed">
                <strong className="text-[#1B221E] dark:text-[#EDF2EF] font-medium">White-rot fungi</strong> (<span className="italic">Trametes</span>, <span className="italic">Pleurotus</span>) bleach decaying wood fibrously; <strong className="text-[#1B221E] dark:text-[#EDF2EF] font-medium">brown-rot fungi</strong> (<span className="italic">Laetiporus</span>) leave brittle cubical brown cracks.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
                03. Note Host &amp; Bruising
              </h3>
              <p className="text-sm text-[#4E5A53] dark:text-[#A1B0A8] leading-relaxed">
                Record whether the host tree is broadleaf hardwood or conifer, any color shift on bruised pores or gills, and spore deposit color on half-black, half-white paper.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {MYCOLOGY_SOURCES.map((source) => (
              <a
                key={source.name}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between p-4 rounded-lg border border-[#D8DDD6] dark:border-[#2B3732] bg-[#FAFAF8] dark:bg-[#131917] hover:border-[#1E563F] dark:hover:border-[#38A169] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1B221E] dark:text-[#EDF2EF] group-hover:text-[#1E563F] dark:group-hover:text-[#68D391]">
                      {source.name}
                    </h3>
                    <ExternalLink
                      className="w-3.5 h-3.5 text-[#4E5A53] dark:text-[#A1B0A8] group-hover:text-[#1E563F] dark:group-hover:text-[#68D391] shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-xs font-mono text-[#4E5A53] dark:text-[#A1B0A8] mt-0.5">
                    {source.domain}
                  </p>
                </div>
                <p className="text-xs text-[#36403A] dark:text-[#CBD5CE] leading-relaxed mt-2">
                  {source.focus}
                </p>
              </a>
            ))}
          </div>
        )}
      </section>

      <section id="safety-notice">
        <SafetyBanner />
      </section>
    </div>
  );
}
