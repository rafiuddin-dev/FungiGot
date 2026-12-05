import { useState, useRef, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';
import {
  IdentificationReport,
  PhotoSlotId,
  SpecimenContextInput,
  SpecimenPhotoInput,
} from './types/fungi';
import { SampleSpecimenPreset } from './data/mycologyReference';
import { UploadWorkspace } from './components/UploadWorkspace';
import { ResultsDashboard } from './components/ResultsDashboard';
import { ReferenceSection } from './components/ReferenceSection';

const INITIAL_CONTEXT: SpecimenContextInput = {
  location: '',
  season: '',
  substrate: '',
  bruisingNotes: '',
};

type ThemeMode = 'light' | 'dark';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('fungigot_theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [photos, setPhotos] = useState<Partial<Record<PhotoSlotId, SpecimenPhotoInput>>>({});
  const [context, setContext] = useState<SpecimenContextInput>(INITIAL_CONTEXT);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [report, setReport] = useState<IdentificationReport | null>(null);

  const resultsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('fungigot_theme', theme);
  }, [theme]);

  function handleUpdatePhoto(slot: PhotoSlotId, photo: SpecimenPhotoInput | null) {
    setErrorMessage(null);
    setPhotos((prev) => {
      const next = { ...prev };
      if (photo) {
        next[slot] = photo;
      } else {
        delete next[slot];
      }
      return next;
    });
  }

  function handleLoadSample(preset: SampleSpecimenPreset, photo: SpecimenPhotoInput) {
    setErrorMessage(null);
    setReport(null);
    setPhotos({ [preset.slot]: photo });
    setContext(preset.context);
  }

  function handleReset() {
    setPhotos({});
    setContext(INITIAL_CONTEXT);
    setReport(null);
    setErrorMessage(null);
    document.getElementById('specimen-lab')?.scrollIntoView({ behavior: 'smooth' });
  }

  async function handleIdentify() {
    const attachedPhotos = Object.values(photos).filter(Boolean) as SpecimenPhotoInput[];
    if (attachedPhotos.length === 0) {
      setErrorMessage('Please attach at least one specimen photograph before identifying.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/identify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: attachedPhotos.map((p) => ({
            slot: p.slot,
            mimeType: p.mimeType,
            data: p.data,
          })),
          context,
        }),
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(payload?.error || `Identification failed (HTTP ${response.status}).`);
      }

      setReport(payload as IdentificationReport);
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to reach identification service.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  const primaryUserPreview =
    photos.cap?.previewUrl ||
    photos.underside?.previewUrl ||
    photos.stipe_base?.previewUrl ||
    photos.habitat?.previewUrl ||
    null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F0] dark:bg-[#0E1311] text-[#1B221E] dark:text-[#EDF2EF] transition-colors duration-200">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F6F5F0]/95 dark:bg-[#0E1311]/95 backdrop-blur-xs border-b border-[#D8DDD6] dark:border-[#2B3732] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight text-[#1E563F] dark:text-[#68D391] whitespace-nowrap shrink-0"
          >
            <img
              src="/assets/aistudio/rsz_fungigot_mushroom_identification_logo_71447113.jpg"
              alt="FungiGot logo"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-lg object-cover border border-[#D8DDD6] dark:border-[#2B3732] shrink-0"
            />
            <span>FungiGot</span>
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4E5A53] dark:text-[#A1B0A8]"
          >
            <a
              href="#specimen-lab"
              className="hover:text-[#1B221E] dark:hover:text-[#EDF2EF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Specimen Lab
            </a>
            <a
              href="#field-protocol"
              className="hover:text-[#1B221E] dark:hover:text-[#EDF2EF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Field Guide
            </a>
            <a
              href="#taxonomic-sources"
              className="hover:text-[#1B221E] dark:hover:text-[#EDF2EF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Sources
            </a>
            <a
              href="#safety-notice"
              className="hover:text-[#1B221E] dark:hover:text-[#EDF2EF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Safety
            </a>
          </nav>

          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1E563F] hover:bg-[#164230] dark:bg-[#226B4B] dark:hover:bg-[#2B825C] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            New Identification
          </button>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
        {/* Hero Intro Row with Light / Dark Theme Switch */}
        <section className="mb-7 flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <p className="text-xs font-mono text-[#4E5A53] dark:text-[#A1B0A8] tracking-wide mb-2">
              Macrofungi &amp; Wood-Decay Field Workbench
            </p>
            <h1
              className="text-3xl sm:text-4xl font-semibold text-[#1B221E] dark:text-[#EDF2EF] leading-[1.15] max-w-2xl"
              style={{ textWrap: 'balance' }}
            >
              Identify wild mushrooms and wood-decay fungi from field photos.
            </h1>
            <p className="text-sm sm:text-base text-[#4E5A53] dark:text-[#A1B0A8] mt-2.5 max-w-2xl leading-relaxed">
              Upload one to four specimen angles for morphological analysis, ranked candidates, toxic look-alike checks, and live GBIF &amp; iNaturalist records.
            </p>
          </div>

          {/* Segmented Light / Dark Mode Switch */}
          <div
            role="group"
            aria-label="Color theme"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EFF1EC] dark:bg-[#161D1A] border border-[#D8DDD6] dark:border-[#2B3732] self-start md:self-auto shrink-0"
          >
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-pressed={theme === 'light'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                theme === 'light'
                  ? 'bg-white text-[#1B221E] shadow-xs'
                  : 'text-[#4E5A53] dark:text-[#A1B0A8] hover:text-[#1B221E] dark:hover:text-[#EDF2EF]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              Light
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                theme === 'dark'
                  ? 'bg-[#226B4B] text-white shadow-xs'
                  : 'text-[#4E5A53] dark:text-[#A1B0A8] hover:text-[#1B221E] dark:hover:text-[#EDF2EF]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              Dark
            </button>
          </div>
        </section>

        {/* Split Workbench: Photos Left, Field Notes & Action Right */}
        <UploadWorkspace
          photos={photos}
          context={context}
          isAnalyzing={isAnalyzing}
          errorMessage={errorMessage}
          onUpdatePhoto={handleUpdatePhoto}
          onLoadSample={handleLoadSample}
          onUpdateContext={setContext}
          onSubmit={handleIdentify}
          onReset={handleReset}
        />

        {/* Loading State */}
        {isAnalyzing && (
          <div
            aria-live="polite"
            className="mt-8 bg-white dark:bg-[#161D1A] border border-[#D8DDD6] dark:border-[#2B3732] rounded-xl p-8 text-center space-y-2.5 transition-colors"
          >
            <p className="text-sm font-mono font-semibold text-[#1E563F] dark:text-[#68D391]">
              Analyzing cap, hymenium, stem base, and wood-decay morphology...
            </p>
            <p className="text-xs text-[#4E5A53] dark:text-[#A1B0A8]">
              Fetching verified taxonomy, reference photos, and distribution maps from GBIF and iNaturalist.
            </p>
          </div>
        )}

        {/* Tabbed Identification Results */}
        <div ref={resultsRef}>
          {report && !isAnalyzing && (
            <ResultsDashboard
              report={report}
              userPhotoPreview={primaryUserPreview}
              isDark={theme === 'dark'}
            />
          )}
        </div>

        {/* Field Guide & Database References */}
        <ReferenceSection />
      </main>

      <footer className="border-t border-[#D8DDD6] dark:border-[#2B3732] bg-[#FAFAF8] dark:bg-[#131917] mt-14 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#4E5A53] dark:text-[#A1B0A8]">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/rsz_fungigot_mushroom_identification_logo_71447113.jpg"
              alt="FungiGot logo"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-md object-cover border border-[#D8DDD6] dark:border-[#2B3732] shrink-0"
            />
            <p>FungiGot — Educational Mycological Reference &amp; Taxonomic Workbench</p>
          </div>
          <p>Taxonomy verified via GBIF &amp; iNaturalist · Never use for edibility decisions</p>
        </div>
      </footer>
    </div>
  );
}
