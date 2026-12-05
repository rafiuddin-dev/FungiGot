import { PhotoSlotId, SpecimenContextInput } from '../types/fungi';

export interface SampleSpecimenPreset {
  id: string;
  label: string;
  category: string;
  imageUrl: string;
  slot: PhotoSlotId;
  context: SpecimenContextInput;
}

export const SAMPLE_SPECIMENS: SampleSpecimenPreset[] = [
  {
    id: 'turkey-tail',
    label: 'Tiered Polypore on Oak Log',
    category: 'Wood-Decay Polypore',
    imageUrl: '/src/assets/images/specimen_turkey_tail_1796485147920.jpg',
    slot: 'cap',
    context: {
      location: 'Pacific Northwest / Temperate Broadleaf Woodland',
      season: 'Autumn (October)',
      substrate: 'Dead Wood / Log',
      bruisingNotes: 'Leathery thin brackets with concentric dark brown and cream zones',
    },
  },
  {
    id: 'chicken-woods',
    label: 'Sulfur-Orange Shelf Brackets',
    category: 'Hardwood Heart-Rot',
    imageUrl: '/src/assets/images/specimen_chicken_woods_1796485148070.jpg',
    slot: 'cap',
    context: {
      location: 'Eastern North America / Oak Forest',
      season: 'Late Summer (September)',
      substrate: 'Living Hardwood',
      bruisingNotes: 'Thick fleshy bright yellow-orange shelves, sulfur yellow margin',
    },
  },
  {
    id: 'amanita-muscaria',
    label: 'Red-Capped Agaric with Volva',
    category: 'Mycorrhizal Agaric',
    imageUrl: '/src/assets/images/specimen_amanita_muscaria_1796485148198.jpg',
    slot: 'stipe_base',
    context: {
      location: 'Northern Temperate Conifer Woodland',
      season: 'Autumn (October)',
      substrate: 'Soil / Leaf Litter',
      bruisingNotes: 'White warts on crimson cap, skirted ring, concentric ringed basal bulb',
    },
  },
  {
    id: 'oyster-log',
    label: 'Clustered Gray Shelf Agaric',
    category: 'Wood-Decay Agaric',
    imageUrl: '/src/assets/images/specimen_oyster_log_1796485148469.jpg',
    slot: 'underside',
    context: {
      location: 'Western Europe / Beech Woodland',
      season: 'Late Autumn (November)',
      substrate: 'Dead Wood / Log',
      bruisingNotes: 'Decurrent white gills running down lateral stem, faint anise scent',
    },
  },
];

export interface AuthoritativeSource {
  name: string;
  domain: string;
  url: string;
  focus: string;
}

export const MYCOLOGY_SOURCES: AuthoritativeSource[] = [
  {
    name: 'MushroomExpert.com',
    domain: 'mushroomexpert.com',
    url: 'https://www.mushroomexpert.com/',
    focus: 'Comprehensive North American morphological keys, spore dimensions, and macrofungi monographs.',
  },
  {
    name: 'MushroomExpert: Fungi on Wood',
    domain: 'mushroomexpert.com/fungionwood',
    url: 'https://mushroomexpert.com/fungionwood/Taxonomic%20Classification.htm',
    focus: 'Taxonomic classification of wood-decaying polypores, crusts, jelly fungi, and lignicolous agarics.',
  },
  {
    name: 'MycoBank',
    domain: 'mycobank.org',
    url: 'https://www.mycobank.org/',
    focus: 'International nomenclatural repository of accepted fungal names, basionyms, and descriptions.',
  },
  {
    name: 'Index Fungorum',
    domain: 'indexfungorum.org',
    url: 'https://www.indexfungorum.org/',
    focus: 'Global fungal nomenclatural database maintained by Royal Botanic Gardens Kew and partners.',
  },
  {
    name: 'First Nature Fungi Guide',
    domain: 'first-nature.com',
    url: 'https://www.first-nature.com/fungi/~id-guide.php',
    focus: 'European & British field descriptions, ecological habitats, and look-alike comparisons.',
  },
  {
    name: 'NatureSpot Fungi Gallery',
    domain: 'naturespot.org',
    url: 'https://www.naturespot.org/gallery/fungi',
    focus: 'Verified visual identification records across British macrofungi, brackets, and rusts.',
  },
  {
    name: 'Bucks Fungus Group',
    domain: 'bucksfungusgroup.org.uk',
    url: 'https://www.bucksfungusgroup.org.uk/',
    focus: 'Regional British woodland foray records, substrate associations, and seasonal phenology.',
  },
  {
    name: 'Outer Hebrides Fungi',
    domain: 'outerhebridesfungi.co.uk',
    url: 'https://www.outerhebridesfungi.co.uk/',
    focus: 'Specialized maritime, grassland, peat, and coastal dune macrofungi documentation.',
  },
  {
    name: 'British Mycological Society',
    domain: 'britmycolsoc.org.uk',
    url: 'https://www.britmycolsoc.org.uk/identification.html',
    focus: 'Official identification protocols, microscopy guidance, and UK recording standards.',
  },
  {
    name: 'NHBS Guide to Fungi ID',
    domain: 'nhbs.com',
    url: 'https://www.nhbs.com/blog/the-nhbs-guide-to-fungi-identification?srsltid=AY6E960rbFQRuQcahk4FW9TnzTIlURoVKUaAFi7cKm6he4pX6m4FwH6r',
    focus: 'Field methodology covering gill attachment, spore print preparation, and wood-decay forms.',
  },
];
