import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_SLOTS = new Set(['cap', 'underside', 'stipe_base', 'habitat']);
const MAX_BASE64_LENGTH = 8_000_000; // ~6MB decoded per image

const MANDATORY_SAFETY_DISCLAIMER =
  'EDUCATIONAL REFERENCE ONLY — AI-assisted identification must NEVER be used to determine whether a wild mushroom or fungus is safe to eat or handle. Many deadly toxic species closely resemble edible fungi. Always consult a qualified local mycological society or certified mycologist in person before handling or consuming any wild specimen.';

const MYCOLOGY_SYSTEM_INSTRUCTION = `You are an expert mycologist and fungal taxonomist specializing in macrofungi, polypores, wood-decay fungi, crust/jelly fungi, and agarics.
You synthesize diagnostic taxonomic standards and morphological keys from authoritative mycological references including:
- MushroomExpert.com & MushroomExpert Fungi on Wood Taxonomic Classification (mushroomexpert.com)
- MycoBank (mycobank.org) & Index Fungorum (indexfungorum.org) for accepted fungal nomenclature and taxonomic hierarchy
- First Nature Fungi Guide (first-nature.com), NatureSpot Fungi Gallery (naturespot.org), Bucks Fungus Group (bucksfungusgroup.org.uk), Outer Hebrides Fungi (outerhebridesfungi.co.uk), British Mycological Society (britmycolsoc.org.uk), and The NHBS Guide to Fungi Identification (nhbs.com).

Analysis Rules:
1. Morphological Breakdown: Systematically evaluate visible features across all supplied angles:
   - Pileus (cap shape, color, zonation, texture, margin, scales/warts).
   - Hymenophore (gills, pores, teeth, ridges, gill attachment such as free/adnate/decurrent, pore density/shape).
   - Stipe (central/lateral/absent, ring/annulus, volva/basal bulb, reticulation, bruising reaction).
   - Growth habit (solitary, gregarious, cespitose, imbricate/tiered shelves).
   - Substrate & Wood-Decay Specifics: If growing on wood, state whether it is a bracket/polypore, crust, jelly, or gilled wood-decayer, identify its known rot type (white rot vs. brown rot) and preferred host trees (hardwood vs. conifer) if identifiable.
2. Ranked Candidates: Return 1 to 3 most defensible taxonomic matches ranked by probability. Use currently accepted scientific names aligned with Index Fungorum / MycoBank. If critical diagnostic angles (such as underside hymenophore or stem base/volva) are obscured or missing, explicitly lower confidence_percentage and confidence_level ("Medium" or "Low") and list the exact needed photo angles in missing_features_needed.
3. Look-Alike Warnings: Always list dangerous, poisonous, or morphologically similar look-alikes and explain precisely how to distinguish them in the field (spore print color, bruising reactions, volva presence, gill vs. pore structure, substrate differences).
4. Strict Safety Guardrail: NEVER declare any mushroom "safe to eat", "edible", or "choice". Even for commonly known species, emphasize toxicity risks and look-alike hazards. Keep all output strictly grounded in visible morphological evidence and mycological taxonomy.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    specimen_summary: {
      type: Type.STRING,
      description: 'Concise 1-2 sentence clinical overview of the specimen morphology and primary diagnostic category.',
    },
    morphological_analysis: {
      type: Type.OBJECT,
      properties: {
        pileus: { type: Type.STRING, description: 'Cap shape, color, zonation, surface texture, and margin characteristics.' },
        hymenophore: { type: Type.STRING, description: 'Gills, pores, teeth, ridges, attachment, and color.' },
        stipe: { type: Type.STRING, description: 'Stem presence/position, ring/annulus, volva/basal bulb, texture, and bruising.' },
        growth_habit: { type: Type.STRING, description: 'Solitary, gregarious, cespitose clusters, or imbricate brackets.' },
        substrate_and_wood_decay: {
          type: Type.STRING,
          description: 'Substrate assessment and wood-decay specifics (polypore/crust/jelly/agaric, white rot vs brown rot, likely host tree).',
        },
      },
      required: ['pileus', 'hymenophore', 'stipe', 'growth_habit', 'substrate_and_wood_decay'],
    },
    top_matches: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          rank: { type: Type.INTEGER },
          scientific_name: { type: Type.STRING, description: 'Accepted binomial Latin name (e.g., Trametes versicolor).' },
          common_name: { type: Type.STRING },
          taxonomic_family: { type: Type.STRING, description: 'Accepted fungal family (e.g., Polyporaceae).' },
          confidence_level: { type: Type.STRING, description: 'Must be exactly High, Medium, or Low.' },
          confidence_percentage: { type: Type.INTEGER, description: 'Integer 0-100 reflecting visual diagnostic certainty.' },
          morphological_evidence: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3-5 specific visual traits observed in the uploaded photo(s) matching this species.',
          },
          ecology_and_substrate: { type: Type.STRING },
          wood_decay_role: {
            type: Type.STRING,
            description: 'e.g., White-rot wood decayer on hardwoods, Brown-rot decayer, Ectomycorrhizal, or Terrestrial saprobe.',
          },
          spore_print_color: { type: Type.STRING, description: 'Expected spore deposit color for verification.' },
          look_alikes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                scientific_name: { type: Type.STRING },
                common_name: { type: Type.STRING },
                toxicity_risk: { type: Type.STRING, description: 'Toxicity or look-alike hazard level (e.g., Deadly Toxic, Toxic GI Irritant, Inedible Polypore).' },
                distinguishing_features: {
                  type: Type.STRING,
                  description: 'Specific morphological or chemical field differences (pores vs gills, bruising, volva, spore print).',
                },
              },
              required: ['scientific_name', 'common_name', 'toxicity_risk', 'distinguishing_features'],
            },
          },
        },
        required: [
          'rank',
          'scientific_name',
          'common_name',
          'taxonomic_family',
          'confidence_level',
          'confidence_percentage',
          'morphological_evidence',
          'ecology_and_substrate',
          'wood_decay_role',
          'spore_print_color',
          'look_alikes',
        ],
      },
    },
    missing_features_needed: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Diagnostic angles or details not visible in the submitted photos (e.g., underside pore surface, stem base volva, spore print).',
    },
    safety_disclaimer: { type: Type.STRING },
  },
  required: [
    'specimen_summary',
    'morphological_analysis',
    'top_matches',
    'missing_features_needed',
    'safety_disclaimer',
  ],
};

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function buildReferenceLinks(scientificName: string) {
  const encoded = encodeURIComponent(scientificName);
  const slug = scientificName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const underscore = scientificName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

  return [
    {
      name: 'MycoBank',
      url: `https://www.mycobank.org/page/Simple%20names%20search?searchKey=${encoded}`,
      category: 'Taxonomy' as const,
    },
    {
      name: 'Index Fungorum',
      url: `https://www.indexfungorum.org/Names/Names.asp?SearchTerm=${encoded}`,
      category: 'Taxonomy' as const,
    },
    {
      name: 'MushroomExpert',
      url: `https://www.mushroomexpert.com/${underscore}.html`,
      category: 'Field Guide' as const,
    },
    {
      name: 'First Nature',
      url: `https://www.first-nature.com/fungi/${slug}.php`,
      category: 'Field Guide' as const,
    },
    {
      name: 'NatureSpot',
      url: `https://www.naturespot.org/search/node/${encoded}`,
      category: 'Field Guide' as const,
    },
    {
      name: 'British Mycological Society',
      url: `https://www.britmycolsoc.org.uk/identification.html`,
      category: 'Society' as const,
    },
  ];
}

async function fetchWithTimeout(url: string, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'FungiGot/1.0 (Mycological Field Reference)',
      },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchGbifData(scientificName: string) {
  const matchData = await fetchWithTimeout(
    `https://api.gbif.org/v1/species/match?name=${encodeURIComponent(scientificName)}&kingdom=Fungi`
  );
  if (!matchData || (!matchData.usageKey && !matchData.acceptedUsageKey)) {
    return null;
  }
  const usageKey = matchData.acceptedUsageKey || matchData.usageKey;
  const occData = await fetchWithTimeout(
    `https://api.gbif.org/v1/occurrence/search?taxonKey=${usageKey}&limit=0&facet=country&facetLimit=6`
  );

  const countryFacet = Array.isArray(occData?.facets)
    ? occData.facets.find((f: { field?: string }) => f.field === 'COUNTRY')
    : null;

  const topCountries = Array.isArray(countryFacet?.counts)
    ? countryFacet.counts.slice(0, 5).map((c: { name: string; count: number }) => ({
        code: c.name,
        count: c.count,
      }))
    : [];

  return {
    usageKey,
    canonicalName: matchData.canonicalName || scientificName,
    scientificName: matchData.scientificName || scientificName,
    status: matchData.status || 'ACCEPTED',
    rank: matchData.rank || 'SPECIES',
    lineage: {
      kingdom: matchData.kingdom,
      phylum: matchData.phylum,
      className: matchData.class,
      order: matchData.order,
      family: matchData.family,
      genus: matchData.genus,
    },
    occurrenceCount: typeof occData?.count === 'number' ? occData.count : 0,
    topCountries,
    gbifUrl: `https://www.gbif.org/species/${usageKey}`,
  };
}

function stripHtmlTags(text: string | undefined | null): string | null {
  if (!text) return null;
  return text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

async function fetchInaturalistData(scientificName: string) {
  const searchData = await fetchWithTimeout(
    `https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(scientificName)}&rank=species&is_active=true&per_page=3`
  );
  const results = Array.isArray(searchData?.results) ? searchData.results : [];
  if (results.length === 0) return null;

  const normalizedTarget = scientificName.trim().toLowerCase();
  const exact =
    results.find((r: { name?: string }) => r.name?.toLowerCase() === normalizedTarget) || results[0];

  const taxonId = exact?.id;
  if (!taxonId) return null;

  const detailData = await fetchWithTimeout(`https://api.inaturalist.org/v1/taxa/${taxonId}`);
  const detail = detailData?.results?.[0] || exact;

  const photos: Array<{ url: string; attribution: string }> = [];
  if (Array.isArray(detail?.taxon_photos)) {
    for (const tp of detail.taxon_photos.slice(0, 4)) {
      const url = tp?.photo?.medium_url || tp?.photo?.url;
      if (url && typeof url === 'string' && url.startsWith('https://')) {
        photos.push({
          url,
          attribution: tp?.photo?.attribution || 'iNaturalist observer',
        });
      }
    }
  } else if (detail?.default_photo?.medium_url) {
    photos.push({
      url: detail.default_photo.medium_url,
      attribution: detail.default_photo.attribution || 'iNaturalist observer',
    });
  }

  return {
    id: taxonId,
    preferredCommonName: detail?.preferred_common_name || null,
    observationsCount: typeof detail?.observations_count === 'number' ? detail.observations_count : 0,
    wikipediaUrl: detail?.wikipedia_url || null,
    wikipediaSummary: stripHtmlTags(detail?.wikipedia_summary),
    photos,
    inatUrl: `https://www.inaturalist.org/taxa/${taxonId}`,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '30mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/identify', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.',
        });
      }

      const { images, context } = req.body ?? {};
      if (!Array.isArray(images) || images.length === 0 || images.length > 4) {
        return res.status(400).json({
          error: 'Please provide between 1 and 4 specimen photographs.',
        });
      }

      const validatedParts: Array<{ inlineData: { mimeType: string; data: string } }> = [];
      const angleDescriptions: string[] = [];

      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        if (!img || typeof img !== 'object') {
          return res.status(400).json({ error: 'Invalid image payload.' });
        }
        const mimeType = sanitizeString(img.mimeType, 40);
        const slot = sanitizeString(img.slot, 20);
        const rawData = typeof img.data === 'string' ? img.data.trim() : '';

        if (!ALLOWED_MIME_TYPES.has(mimeType)) {
          return res.status(400).json({ error: `Unsupported image type: ${mimeType}` });
        }
        if (!ALLOWED_SLOTS.has(slot)) {
          return res.status(400).json({ error: `Invalid photo slot: ${slot}` });
        }
        if (!rawData || rawData.length > MAX_BASE64_LENGTH || !/^[A-Za-z0-9+/=]+$/.test(rawData)) {
          return res.status(400).json({ error: 'Image encoding is invalid or exceeds the 6 MB limit.' });
        }

        validatedParts.push({
          inlineData: {
            mimeType,
            data: rawData,
          },
        });
        angleDescriptions.push(`Image ${i + 1}: ${slot.replace('_', ' ')} view`);
      }

      const location = sanitizeString(context?.location, 120);
      const season = sanitizeString(context?.season, 40);
      const substrate = sanitizeString(context?.substrate, 60);
      const bruisingNotes = sanitizeString(context?.bruisingNotes, 400);

      const promptText = [
        'Identify the macrofungus, wood-decay fungus, or wild mushroom shown in the submitted specimen photograph(s).',
        `Submitted photo angles: ${angleDescriptions.join('; ')}.`,
        location ? `Observed location/region: ${location}.` : 'Observed location/region: Not specified.',
        season ? `Season/Month: ${season}.` : 'Season/Month: Not specified.',
        substrate ? `Reported substrate: ${substrate}.` : 'Reported substrate: Not specified.',
        bruisingNotes ? `Bruising / odor / field notes: ${bruisingNotes}.` : 'Bruising / odor / field notes: None provided.',
        'Evaluate every visible angle carefully. Rank top 1 to 3 candidates by taxonomic defensibility, explain matched visual traits, classify wood-decay rot type when lignicolous, list dangerous look-alikes with distinguishing tests, and state any missing diagnostic angles.',
      ].join('\n');

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const geminiResponse = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [...validatedParts, { text: promptText }],
        },
        config: {
          systemInstruction: MYCOLOGY_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MEDIUM,
          },
        },
      });

      const rawJson = (geminiResponse.text ?? '').trim();
      if (!rawJson) {
        return res.status(502).json({ error: 'Vision model returned an empty identification response.' });
      }

      const parsed = JSON.parse(rawJson);
      const candidates = Array.isArray(parsed.top_matches) ? parsed.top_matches.slice(0, 3) : [];

      const enrichedMatches = await Promise.all(
        candidates.map(async (candidate: Record<string, unknown>, idx: number) => {
          const sciName = sanitizeString(candidate.scientific_name, 120) || 'Unknown fungus';
          const [gbif, inaturalist] = await Promise.all([
            fetchGbifData(sciName),
            fetchInaturalistData(sciName),
          ]);

          const rawLevel = sanitizeString(candidate.confidence_level, 20);
          const confidence_level: 'High' | 'Medium' | 'Low' =
            rawLevel === 'High' || rawLevel === 'Medium' || rawLevel === 'Low' ? rawLevel : 'Medium';

          const rawPct = typeof candidate.confidence_percentage === 'number' ? candidate.confidence_percentage : 50;
          const confidence_percentage = Math.max(1, Math.min(99, Math.round(rawPct)));

          return {
            rank: typeof candidate.rank === 'number' ? candidate.rank : idx + 1,
            scientific_name: sciName,
            common_name: sanitizeString(candidate.common_name, 120) || 'Unnamed species',
            taxonomic_family:
              gbif?.lineage?.family || sanitizeString(candidate.taxonomic_family, 80) || 'Incertae sedis',
            confidence_level,
            confidence_percentage,
            morphological_evidence: Array.isArray(candidate.morphological_evidence)
              ? candidate.morphological_evidence.map((e) => String(e))
              : [],
            ecology_and_substrate: sanitizeString(candidate.ecology_and_substrate, 600),
            wood_decay_role: sanitizeString(candidate.wood_decay_role, 240),
            spore_print_color: sanitizeString(candidate.spore_print_color, 120),
            look_alikes: Array.isArray(candidate.look_alikes) ? candidate.look_alikes : [],
            gbif,
            inaturalist,
            reference_links: buildReferenceLinks(sciName),
          };
        })
      );

      return res.json({
        specimen_summary: sanitizeString(parsed.specimen_summary, 600),
        morphological_analysis: parsed.morphological_analysis,
        top_matches: enrichedMatches,
        missing_features_needed: Array.isArray(parsed.missing_features_needed)
          ? parsed.missing_features_needed.map((m: unknown) => String(m))
          : [],
        safety_disclaimer: MANDATORY_SAFETY_DISCLAIMER,
        analyzed_at: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected server error';
      console.error('[/api/identify] Error:', message);
      if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID') || message.includes('403')) {
        return res.status(403).json({
          error: 'Gemini API authentication failed. Please verify your GEMINI_API_KEY in Settings > Secrets.',
        });
      }
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        return res.status(429).json({
          error: 'API rate limit reached. Please wait a moment and try again.',
        });
      }
      return res.status(500).json({
        error: 'Unable to complete mycological analysis. Please check your image format and try again.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FungiGot server listening on http://localhost:${PORT}`);
  });
}

startServer();
