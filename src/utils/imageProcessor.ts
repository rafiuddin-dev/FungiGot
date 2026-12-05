import { PhotoSlotId, SpecimenPhotoInput } from '../types/fungi';

const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.86;

export const SLOT_METADATA: Record<
  PhotoSlotId,
  { title: string; subtitle: string; hint: string }
> = {
  cap: {
    title: '01. Cap / Top View',
    subtitle: 'Pileus surface',
    hint: 'Shape, color bands, scales, warts, margin edge',
  },
  underside: {
    title: '02. Underside',
    subtitle: 'Hymenium',
    hint: 'Gills, pores, teeth, ridges, stem attachment',
  },
  stipe_base: {
    title: '03. Side Profile & Base',
    subtitle: 'Stipe & volva',
    hint: 'Ring/annulus, basal bulb, volva cup, bruising',
  },
  habitat: {
    title: '04. Habitat & Substrate',
    subtitle: 'Ecological context',
    hint: 'Decaying log, living hardwood, conifer, moss, soil',
  },
};

function compressCanvasToBase64(img: HTMLImageElement): {
  mimeType: 'image/jpeg';
  data: string;
  previewUrl: string;
} {
  let { width, height } = img;
  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    if (width >= height) {
      height = Math.round((height * MAX_DIMENSION) / width);
      width = MAX_DIMENSION;
    } else {
      width = Math.round((width * MAX_DIMENSION) / height);
      height = MAX_DIMENSION;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas context unavailable for image processing.');
  }
  ctx.drawImage(img, 0, 0, width, height);
  const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
  const base64 = dataUrl.split(',')[1] || '';
  return {
    mimeType: 'image/jpeg',
    data: base64,
    previewUrl: dataUrl,
  };
}

export async function processImageFile(
  file: File,
  slot: PhotoSlotId
): Promise<SpecimenPhotoInput> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (JPEG, PNG, WebP) are supported.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode selected image.'));
      el.src = objectUrl;
    });
    const processed = compressCanvasToBase64(img);
    return {
      slot,
      label: SLOT_METADATA[slot].title,
      mimeType: processed.mimeType,
      data: processed.data,
      previewUrl: processed.previewUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function processImageUrl(
  url: string,
  slot: PhotoSlotId
): Promise<SpecimenPhotoInput> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not load specimen sample image.'));
    el.src = url;
  });

  const processed = compressCanvasToBase64(img);
  return {
    slot,
    label: SLOT_METADATA[slot].title,
    mimeType: processed.mimeType,
    data: processed.data,
    previewUrl: processed.previewUrl,
  };
}
