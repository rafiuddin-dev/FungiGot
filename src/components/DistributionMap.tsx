import { useState } from 'react';
import { Globe, ExternalLink } from 'lucide-react';
import { GbifTaxonData } from '../types/fungi';

type MapRegionKey = 'global' | 'europe' | 'north_america' | 'asia_pacific';

interface RegionViewport {
  label: string;
  z: number;
  xs: number[];
  ys: number[];
}

const REGION_VIEWPORTS: Record<MapRegionKey, RegionViewport> = {
  global: {
    label: 'Global',
    z: 1,
    xs: [0, 1],
    ys: [0, 1],
  },
  north_america: {
    label: 'N. America',
    z: 2,
    xs: [0, 1],
    ys: [1, 2],
  },
  europe: {
    label: 'Europe & UK',
    z: 2,
    xs: [1, 2],
    ys: [1, 2],
  },
  asia_pacific: {
    label: 'Asia & Oceania',
    z: 2,
    xs: [2, 3],
    ys: [1, 2],
  },
};

interface DistributionMapProps {
  gbif: GbifTaxonData | null;
  speciesName: string;
  isDark?: boolean;
}

export function DistributionMap({ gbif, speciesName, isDark = false }: DistributionMapProps) {
  const [region, setRegion] = useState<MapRegionKey>('global');
  const [baseErrorCount, setBaseErrorCount] = useState(0);

  if (!gbif || !gbif.usageKey) {
    return (
      <div className="border border-[#D8DDD6] dark:border-[#2B3732] rounded-lg p-4 bg-[#FAFAF8] dark:bg-[#131917]">
        <div className="flex items-center gap-2 text-xs font-mono text-[#4E5A53] dark:text-[#A1B0A8]">
          <Globe className="w-4 h-4 text-[#1E563F] dark:text-[#68D391]" aria-hidden="true" />
          <span>GBIF Occurrence Map Unavailable</span>
        </div>
        <p className="text-xs text-[#4E5A53] dark:text-[#A1B0A8] mt-1.5">
          No exact GBIF taxonomic match was returned for {speciesName}.
        </p>
      </div>
    );
  }

  const viewport = REGION_VIEWPORTS[region];
  const basemapStyle = isDark ? 'dark_all' : 'light_all';

  return (
    <div className="border border-[#D8DDD6] dark:border-[#2B3732] rounded-lg bg-[#FAFAF8] dark:bg-[#131917] overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 border-b border-[#E5E8E3] dark:border-[#25302B] bg-white dark:bg-[#161D1A]">
        <div className="flex items-center gap-2 min-w-0">
          <Globe className="w-4 h-4 text-[#1E563F] dark:text-[#68D391] shrink-0" aria-hidden="true" />
          <span className="text-xs font-mono font-semibold text-[#1B221E] dark:text-[#EDF2EF] truncate">
            GBIF Recorded Occurrences
          </span>
          <span className="text-xs font-mono tabular-nums text-[#4E5A53] dark:text-[#A1B0A8] whitespace-nowrap">
            · {gbif.occurrenceCount.toLocaleString()} records
          </span>
        </div>

        <div className="flex items-center gap-1 p-0.5 bg-[#EFF1EC] dark:bg-[#1E2723] rounded-md self-start sm:self-auto">
          {(Object.keys(REGION_VIEWPORTS) as MapRegionKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setRegion(key)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                region === key
                  ? 'bg-white dark:bg-[#161D1A] text-[#1B221E] dark:text-[#EDF2EF] shadow-xs'
                  : 'text-[#4E5A53] dark:text-[#A1B0A8] hover:text-[#1B221E] dark:hover:text-[#EDF2EF]'
              }`}
            >
              {REGION_VIEWPORTS[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Tile Grid Canvas */}
      <div className="relative bg-[#E6ECE8] dark:bg-[#0D1210] aspect-[2/1] sm:aspect-[16/9] overflow-hidden">
        {baseErrorCount >= 4 ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 bg-[#EFF1EC] dark:bg-[#131917]">
            <Globe className="w-6 h-6 text-[#4E5A53] dark:text-[#A1B0A8] mb-2" aria-hidden="true" />
            <p className="text-xs text-[#4E5A53] dark:text-[#A1B0A8]">
              Map tile preview unavailable offline. View full interactive records on GBIF.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 grid-rows-2 w-full h-full">
            {viewport.ys.map((y) =>
              viewport.xs.map((x) => (
                <div key={`${viewport.z}-${x}-${y}-${basemapStyle}`} className="relative w-full h-full overflow-hidden">
                  <img
                    src={`https://basemaps.cartocdn.com/${basemapStyle}/${viewport.z}/${x}/${y}.png`}
                    alt=""
                    referrerPolicy="no-referrer"
                    onError={() => setBaseErrorCount((c) => c + 1)}
                    className="w-full h-full object-cover select-none pointer-events-none"
                  />
                  <img
                    src={`https://api.gbif.org/v2/map/occurrence/density/${viewport.z}/${x}/${y}@1x.png?taxonKey=${gbif.usageKey}&style=green.poly`}
                    alt={`GBIF occurrence density for ${speciesName}`}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
                  />
                </div>
              ))
            )}
          </div>
        )}

        <div className="absolute bottom-2 left-2 px-2 py-1 bg-white/90 dark:bg-[#161D1A]/90 border border-[#D8DDD6] dark:border-[#2B3732] rounded text-[10px] font-mono text-[#1B221E] dark:text-[#EDF2EF]">
          GBIF v2 Occurrence Density
        </div>
      </div>

      {/* Top Countries Footer */}
      <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white dark:bg-[#161D1A] border-t border-[#E5E8E3] dark:border-[#25302B]">
        <div className="text-xs text-[#4E5A53] dark:text-[#A1B0A8] min-w-0">
          {gbif.topCountries.length > 0 ? (
            <span className="font-mono tabular-nums">
              Top regions:{' '}
              {gbif.topCountries
                .map((c) => `${c.code} (${c.count.toLocaleString()})`)
                .join(' · ')}
            </span>
          ) : (
            <span>Global distribution summary</span>
          )}
        </div>
        {gbif.gbifUrl && (
          <a
            href={gbif.gbifUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1E563F] dark:text-[#68D391] hover:underline whitespace-nowrap shrink-0"
          >
            Inspect on GBIF
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
}
