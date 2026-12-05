import React, { useRef, useState } from 'react';
import {
  Camera,
  Upload,
  X,
  Loader2,
  Microscope,
  RotateCcw,
  ImagePlus,
  Check,
} from 'lucide-react';
import { PhotoSlotId, SpecimenContextInput, SpecimenPhotoInput } from '../types/fungi';
import { SLOT_METADATA, processImageFile, processImageUrl } from '../utils/imageProcessor';
import { SAMPLE_SPECIMENS, SampleSpecimenPreset } from '../data/mycologyReference';

const SLOT_ORDER: PhotoSlotId[] = ['cap', 'underside', 'stipe_base', 'habitat'];

const SHORT_SLOT_LABELS: Record<PhotoSlotId, string> = {
  cap: 'Cap / Top',
  underside: 'Underside',
  stipe_base: 'Stem & Base',
  habitat: 'Habitat',
};

const QUICK_SUBSTRATES = [
  'Dead Wood / Log',
  'Living Hardwood',
  'Conifer Wood',
  'Soil / Leaf Litter',
  'Moss / Peat',
  'Dung / Compost',
];

const QUICK_SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

interface UploadWorkspaceProps {
  photos: Partial<Record<PhotoSlotId, SpecimenPhotoInput>>;
  context: SpecimenContextInput;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onUpdatePhoto: (slot: PhotoSlotId, photo: SpecimenPhotoInput | null) => void;
  onLoadSample: (preset: SampleSpecimenPreset, photo: SpecimenPhotoInput) => void;
  onUpdateContext: (next: SpecimenContextInput) => void;
  onSubmit: () => void;
  onReset: () => void;
}

export function UploadWorkspace({
  photos,
  context,
  isAnalyzing,
  errorMessage,
  onUpdatePhoto,
  onLoadSample,
  onUpdateContext,
  onSubmit,
  onReset,
}: UploadWorkspaceProps) {
  const [dragActive, setDragActive] = useState<string | null>(null);
  const [processingError, setProcessingError] = useState<string | null>(null);
  const [loadingSampleId, setLoadingSampleId] = useState<string | null>(null);

  const globalFileRef = useRef<HTMLInputElement | null>(null);
  const globalCameraRef = useRef<HTMLInputElement | null>(null);
  const slotFileRefs = useRef<Partial<Record<PhotoSlotId, HTMLInputElement | null>>>({});

  const photoCount = SLOT_ORDER.filter((slot) => Boolean(photos[slot])).length;

  async function assignFilesToSlots(files: FileList | null, preferredSlot?: PhotoSlotId) {
    if (!files || files.length === 0) return;
    setProcessingError(null);
    try {
      const fileArr = Array.from(files).slice(0, 4);
      if (preferredSlot && fileArr.length === 1) {
        const processed = await processImageFile(fileArr[0], preferredSlot);
        onUpdatePhoto(preferredSlot, processed);
        return;
      }

      const emptySlots = SLOT_ORDER.filter((s) => !photos[s]);
      const targetOrder =
        emptySlots.length > 0 ? [...emptySlots, ...SLOT_ORDER] : SLOT_ORDER;

      const used = new Set<PhotoSlotId>();
      let cursor = 0;
      for (const file of fileArr) {
        while (cursor < targetOrder.length && used.has(targetOrder[cursor])) {
          cursor++;
        }
        const slot = targetOrder[cursor] || SLOT_ORDER[0];
        used.add(slot);
        const processed = await processImageFile(file, slot);
        onUpdatePhoto(slot, processed);
      }
    } catch (err) {
      setProcessingError(err instanceof Error ? err.message : 'Unable to process image.');
    }
  }

  async function handleSampleClick(preset: SampleSpecimenPreset) {
    setProcessingError(null);
    setLoadingSampleId(preset.id);
    try {
      const processed = await processImageUrl(preset.imageUrl, preset.slot);
      onLoadSample(preset, processed);
    } catch (err) {
      setProcessingError(err instanceof Error ? err.message : 'Unable to load sample image.');
    } finally {
      setLoadingSampleId(null);
    }
  }

  return (
    <section
      id="specimen-lab"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
    >
      {/* Left 7 Columns: Guided Photo Dropzone + 4 Angle Slots + Quick Sample Strip */}
      <div className="lg:col-span-7 bg-white dark:bg-[#161D1A] border border-[#D8DDD6] dark:border-[#2B3732] rounded-xl p-5 sm:p-6 flex flex-col justify-between transition-colors">
        <div>
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-xl font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
                1. Add Specimen Photos
              </h2>
              <p className="text-xs text-[#4E5A53] dark:text-[#A1B0A8] mt-0.5">
                Start with 1 photo, or add up to 4 angles for the sharpest taxonomic match.
              </p>
            </div>
            {photoCount > 0 && (
              <button
                type="button"
                onClick={onReset}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#4E5A53] dark:text-[#A1B0A8] hover:text-[#1B221E] dark:hover:text-[#EDF2EF] bg-[#EFF1EC] dark:bg-[#1E2723] border border-[#D8DDD6] dark:border-[#2B3732] rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>

          {/* Primary Dropzone */}
          <input
            ref={globalFileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            aria-label="Browse specimen photographs"
            onChange={(e) => {
              assignFilesToSlots(e.target.files);
              e.target.value = '';
            }}
          />
          <input
            ref={globalCameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            aria-label="Capture photo with device camera"
            onChange={(e) => {
              assignFilesToSlots(e.target.files);
              e.target.value = '';
            }}
          />

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive('global');
            }}
            onDragLeave={() => setDragActive(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(null);
              assignFilesToSlots(e.dataTransfer.files);
            }}
            className={`rounded-xl border-2 border-dashed p-5 sm:p-6 text-center transition-colors ${
              dragActive === 'global'
                ? 'border-[#1E563F] dark:border-[#38A169] bg-[#1E563F]/5 dark:bg-[#38A169]/10'
                : 'border-[#C7D0C8] dark:border-[#34433C] bg-[#F8F8F5] dark:bg-[#1B2420]'
            }`}
          >
            <div className="mx-auto w-10 h-10 rounded-lg bg-[#1E563F]/10 dark:bg-[#38A169]/15 text-[#1E563F] dark:text-[#68D391] flex items-center justify-center mb-3">
              <ImagePlus className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-[#1B221E] dark:text-[#EDF2EF]">
              Drag and drop mushroom photos here
            </p>
            <p className="text-xs text-[#4E5A53] dark:text-[#A1B0A8] mt-1 mb-4">
              Supports JPEG, PNG, and WebP · Automatically fills the angle slots below
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => globalFileRef.current?.click()}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E563F] hover:bg-[#164230] dark:bg-[#226B4B] dark:hover:bg-[#2B825C] rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                Choose Photos
              </button>
              <button
                type="button"
                onClick={() => globalCameraRef.current?.click()}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#1B221E] dark:text-[#EDF2EF] bg-white dark:bg-[#161D1A] border border-[#D8DDD6] dark:border-[#2B3732] hover:bg-[#EFF1EC] dark:hover:bg-[#1E2723] rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
              >
                <Camera className="w-3.5 h-3.5 text-[#1E563F] dark:text-[#68D391]" aria-hidden="true" />
                Use Camera
              </button>
            </div>
          </div>

          {/* 4 Interactive Angle Slots */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            {SLOT_ORDER.map((slot, index) => {
              const photo = photos[slot];
              const meta = SLOT_METADATA[slot];
              const isOver = dragActive === slot;

              return (
                <div
                  key={slot}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(slot);
                  }}
                  onDragLeave={() => setDragActive(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(null);
                    assignFilesToSlots(e.dataTransfer.files, slot);
                  }}
                  className={`relative rounded-lg border overflow-hidden transition-colors ${
                    isOver
                      ? 'border-[#1E563F] dark:border-[#38A169] bg-[#1E563F]/5 dark:bg-[#38A169]/10'
                      : photo
                      ? 'border-[#1E563F]/50 dark:border-[#38A169]/50 bg-[#EFF1EC] dark:bg-[#1E2723]'
                      : 'border-[#D8DDD6] dark:border-[#2B3732] bg-[#FAFAF8] dark:bg-[#131917]'
                  }`}
                >
                  <input
                    ref={(el) => {
                      slotFileRefs.current[slot] = el;
                    }}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    aria-label={`Upload ${meta.title}`}
                    onChange={(e) => {
                      assignFilesToSlots(e.target.files, slot);
                      e.target.value = '';
                    }}
                  />

                  {photo ? (
                    <div className="relative group">
                      <img
                        src={photo.previewUrl}
                        alt={meta.title}
                        className="w-full h-24 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => onUpdatePhoto(slot, null)}
                        disabled={isAnalyzing}
                        aria-label={`Remove ${SHORT_SLOT_LABELS[slot]}`}
                        className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/65 text-white hover:bg-[#991B1B] transition-colors"
                      >
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <div className="px-2 py-1.5 bg-white dark:bg-[#161D1A] border-t border-[#D8DDD6] dark:border-[#2B3732] flex items-center justify-between gap-1">
                        <span className="text-[11px] font-medium text-[#1B221E] dark:text-[#EDF2EF] truncate">
                          {SHORT_SLOT_LABELS[slot]}
                        </span>
                        <Check
                          className="w-3 h-3 text-[#1E563F] dark:text-[#68D391] shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => slotFileRefs.current[slot]?.click()}
                      disabled={isAnalyzing}
                      className="w-full h-full min-h-[126px] p-2.5 flex flex-col items-center justify-center text-center hover:bg-[#EFF1EC] dark:hover:bg-[#1E2723] transition-colors"
                    >
                      <span className="text-[10px] font-mono text-[#4E5A53] dark:text-[#A1B0A8] mb-1">
                        0{index + 1}
                      </span>
                      <span className="text-xs font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
                        {SHORT_SLOT_LABELS[slot]}
                      </span>
                      <span className="text-[11px] text-[#4E5A53] dark:text-[#A1B0A8] mt-1 leading-tight line-clamp-2">
                        {meta.subtitle}
                      </span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Sample Specimen Quick-Loader */}
        <div className="mt-5 pt-4 border-t border-[#E5E8E3] dark:border-[#25302B]">
          <p className="text-xs font-medium text-[#4E5A53] dark:text-[#A1B0A8] mb-2.5">
            Try a sample field specimen:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {SAMPLE_SPECIMENS.map((sample) => {
              const isLoading = loadingSampleId === sample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  disabled={isAnalyzing || Boolean(loadingSampleId)}
                  onClick={() => handleSampleClick(sample)}
                  className="group flex flex-col rounded-lg border border-[#D8DDD6] dark:border-[#2B3732] bg-[#FAFAF8] dark:bg-[#131917] hover:border-[#1E563F] dark:hover:border-[#38A169] overflow-hidden text-left transition-colors disabled:opacity-50"
                >
                  <img
                    src={sample.imageUrl}
                    alt={sample.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-16 object-cover"
                  />
                  <div className="p-2">
                    <p className="text-[11px] font-semibold text-[#1B221E] dark:text-[#EDF2EF] group-hover:text-[#1E563F] dark:group-hover:text-[#68D391] truncate">
                      {isLoading ? 'Loading...' : sample.label}
                    </p>
                    <p className="text-[10px] text-[#4E5A53] dark:text-[#A1B0A8] truncate">
                      {sample.category}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right 5 Columns: Friendly Tactile Field Notes & Analyze Button */}
      <div className="lg:col-span-5 bg-white dark:bg-[#161D1A] border border-[#D8DDD6] dark:border-[#2B3732] rounded-xl p-5 sm:p-6 flex flex-col justify-between transition-colors">
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-semibold text-[#1B221E] dark:text-[#EDF2EF]">
              2. Field Notes
            </h2>
            <p className="text-xs text-[#4E5A53] dark:text-[#A1B0A8] mt-0.5">
              Optional details that help separate closely related species.
            </p>
          </div>

          {/* Quick-Tap Substrate Buttons */}
          <div>
            <label className="block text-xs font-medium text-[#1B221E] dark:text-[#EDF2EF] mb-2">
              Growing Surface (Substrate)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {QUICK_SUBSTRATES.map((sub) => {
                const selected = context.substrate === sub;
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() =>
                      onUpdateContext({
                        ...context,
                        substrate: selected ? '' : sub,
                      })
                    }
                    className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors truncate ${
                      selected
                        ? 'bg-[#1E563F] text-white border-[#1E563F] dark:bg-[#226B4B] dark:border-[#38A169]'
                        : 'bg-[#FAFAF8] dark:bg-[#131917] text-[#1B221E] dark:text-[#EDF2EF] border-[#D8DDD6] dark:border-[#2B3732] hover:border-[#1E563F] dark:hover:border-[#38A169]'
                    }`}
                  >
                    {sub}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick-Tap Season Selector */}
          <div>
            <label className="block text-xs font-medium text-[#1B221E] dark:text-[#EDF2EF] mb-2">
              Season Found
            </label>
            <div className="grid grid-cols-4 gap-1.5 p-1 bg-[#EFF1EC] dark:bg-[#1E2723] rounded-lg">
              {QUICK_SEASONS.map((season) => {
                const selected = context.season.toLowerCase().includes(season.toLowerCase());
                return (
                  <button
                    key={season}
                    type="button"
                    onClick={() =>
                      onUpdateContext({
                        ...context,
                        season: selected ? '' : season,
                      })
                    }
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      selected
                        ? 'bg-white dark:bg-[#161D1A] text-[#1B221E] dark:text-[#EDF2EF] shadow-xs'
                        : 'text-[#4E5A53] dark:text-[#A1B0A8] hover:text-[#1B221E] dark:hover:text-[#EDF2EF]'
                    }`}
                  >
                    {season}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Location Input */}
          <div>
            <label
              htmlFor="ctx-location"
              className="block text-xs font-medium text-[#1B221E] dark:text-[#EDF2EF] mb-1.5"
            >
              Region or Country
            </label>
            <input
              id="ctx-location"
              type="text"
              maxLength={120}
              value={context.location}
              onChange={(e) => onUpdateContext({ ...context, location: e.target.value })}
              placeholder="e.g. UK, Pacific Northwest, Appalachia"
              className="w-full px-3 py-2 text-sm bg-[#FAFAF8] dark:bg-[#131917] border border-[#D8DDD6] dark:border-[#2B3732] rounded-lg text-[#1B221E] dark:text-[#EDF2EF] placeholder:text-[#7A8680] dark:placeholder:text-[#6E7C75] focus:outline-none focus:border-[#1E563F] dark:focus:border-[#38A169]"
            />
          </div>

          {/* Bruising & Odor Notes */}
          <div>
            <label
              htmlFor="ctx-notes"
              className="block text-xs font-medium text-[#1B221E] dark:text-[#EDF2EF] mb-1.5"
            >
              Bruising, Milk, or Scent Notes
            </label>
            <textarea
              id="ctx-notes"
              rows={2}
              maxLength={400}
              value={context.bruisingNotes}
              onChange={(e) => onUpdateContext({ ...context, bruisingNotes: e.target.value })}
              placeholder="e.g. stains blue when bruised, milky latex, faint anise odor"
              className="w-full px-3 py-2 text-sm bg-[#FAFAF8] dark:bg-[#131917] border border-[#D8DDD6] dark:border-[#2B3732] rounded-lg text-[#1B221E] dark:text-[#EDF2EF] placeholder:text-[#7A8680] dark:placeholder:text-[#6E7C75] focus:outline-none focus:border-[#1E563F] dark:focus:border-[#38A169] resize-none"
            />
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-[#E5E8E3] dark:border-[#25302B] space-y-3">
          {(processingError || errorMessage) && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-xs text-[#7F1D1D] dark:text-[#FECACA] bg-[#FEF2F2] dark:bg-[#2A1215] border border-[#DC2626]/25 dark:border-[#F87171]/35 rounded-lg"
            >
              {processingError || errorMessage}
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-[#4E5A53] dark:text-[#A1B0A8]">
            <span className="font-mono tabular-nums">
              {photoCount === 0
                ? 'Attach at least 1 photo'
                : `${photoCount} of 4 angles attached`}
            </span>
            <span>Ready for analysis</span>
          </div>

          <button
            type="button"
            onClick={onSubmit}
            disabled={photoCount === 0 || isAnalyzing}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1E563F] hover:bg-[#164230] dark:bg-[#226B4B] dark:hover:bg-[#2B825C] rounded-lg transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Analyzing Specimen...
              </>
            ) : (
              <>
                <Microscope className="w-4 h-4" aria-hidden="true" />
                Identify Specimen
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
