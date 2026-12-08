export interface ImageForensicInfo {
  width: number;
  height: number;
  format: string;
  aiToolMarkers: string[];
  hasCameraExif: boolean;
  summaryNote: string;
}

const KNOWN_AI_SIGNATURES = [
  'midjourney',
  'stable diffusion',
  'automatic1111',
  'comfyui',
  'dall-e',
  'dall·e',
  'openai',
  'c2pa',
  'adobe firefly',
  'photoshop',
  'gimp',
  'canva',
  'leonardo',
  'flux',
  'novelai',
  'dreamstudio',
  'invokeai',
];

function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      URL.revokeObjectURL(url);
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ width: 0, height: 0 });
    };
    img.src = url;
  });
}

export async function inspectImageMetadata(
  file: File
): Promise<ImageForensicInfo> {
  const { width, height } = await getImageDimensions(file);

  // Inspect first 128 KB of binary headers locally for embedded software/AI tags or EXIF markers
  const slice = file.slice(0, 128 * 1024);
  const buffer = await slice.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // Decode ASCII-safe printable slice for metadata scanning
  let ascii = '';
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    ascii += b >= 32 && b <= 126 ? String.fromCharCode(b) : ' ';
  }
  const lower = ascii.toLowerCase();

  const foundMarkers = KNOWN_AI_SIGNATURES.filter((sig) => lower.includes(sig));
  const hasCameraExif =
    lower.includes('exif') &&
    (lower.includes('canon') ||
      lower.includes('nikon') ||
      lower.includes('sony') ||
      lower.includes('apple') ||
      lower.includes('samsung') ||
      lower.includes('pixel') ||
      lower.includes('fnumber') ||
      lower.includes('exposuretime'));

  const format = (file.type.split('/')[1] || 'image').toUpperCase();

  let summaryNote = `Resolution ${width}×${height}px (${format}). `;
  if (foundMarkers.length > 0) {
    summaryNote += `Embedded file header tags mention: ${foundMarkers.join(', ')}.`;
  } else if (hasCameraExif) {
    summaryNote += 'Camera EXIF tags present in file header.';
  } else {
    summaryNote +=
      'No camera EXIF or embedded generator tags found (commonly stripped by messaging apps or screenshots).';
  }

  return {
    width,
    height,
    format,
    aiToolMarkers: foundMarkers,
    hasCameraExif,
    summaryNote,
  };
}
