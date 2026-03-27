export const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

export interface Area {
  width: number;
  height: number;
  x: number;
  y: number;
}

export const getCroppedImg = async (
  imageSrc: string,
  pixelCrop: Area
): Promise<string | null> => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return null;
  }

  // Set canvas size to the cropped area
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  // Draw the cropped image onto the canvas
  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((file) => {
      if (file) {
        resolve(URL.createObjectURL(file));
      } else {
        reject(new Error('Canvas is empty'));
      }
    }, 'image/png');
  });
};

export const mergeImageAndFrame = async (
  croppedImageUrl: string,
  frameUrl: string
): Promise<string | null> => {
  const image = await createImage(croppedImageUrl);
  const frame = await createImage(frameUrl);
  
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return null;
  }

  // Force high-resolution output (1080×1080) regardless of frame's natural size
  const OUTPUT_SIZE = 1080;
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;

  // 1. Fill white background (required for JPEG which has no transparency)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

  // 2. Draw the user's cropped image scaled to full canvas
  ctx.drawImage(image, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

  // 3. Draw the frame overlay scaled to full canvas
  ctx.drawImage(frame, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

  // Output as JPEG at 95% quality for high clarity + smaller size than PNG
  return canvas.toDataURL('image/jpeg', 0.95);
};

