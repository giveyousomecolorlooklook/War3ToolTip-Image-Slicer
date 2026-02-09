
import { TARGET_ORDER } from '../types';

export interface ProcessResult {
  edgeStrip: string;
  centerPiece: string;
}

export const processImage = async (imageSrc: string): Promise<ProcessResult> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      const w = img.width;
      const h = img.height;
      
      const size = Math.min(w, h);
      const offsetX = (w - size) / 2;
      const offsetY = (h - size) / 2;
      
      const pieceSize = size / 3;
      const outPieceSize = Math.floor(pieceSize);
      
      // 1. Create Edge Strip (8 pieces)
      const stripCanvas = document.createElement('canvas');
      stripCanvas.width = outPieceSize * 8;
      stripCanvas.height = outPieceSize;
      const stripCtx = stripCanvas.getContext('2d', { alpha: true });

      // 2. Create Center Piece (1 piece)
      const centerCanvas = document.createElement('canvas');
      centerCanvas.width = outPieceSize;
      centerCanvas.height = outPieceSize;
      const centerCtx = centerCanvas.getContext('2d', { alpha: true });

      if (!stripCtx || !centerCtx) {
        reject(new Error("Canvas context unavailable"));
        return;
      }

      [stripCtx, centerCtx].forEach(ctx => {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.clearRect(0, 0, (ctx.canvas as HTMLCanvasElement).width, (ctx.canvas as HTMLCanvasElement).height);
      });

      // Draw Strip with specific rotations for T and B
      TARGET_ORDER.forEach((pos, index) => {
        const sx = offsetX + (pos.col * pieceSize);
        const sy = offsetY + (pos.row * pieceSize);
        const dx = index * outPieceSize;
        const dy = 0;

        if (pos.shortName === 'T' || pos.shortName === 'B') {
          stripCtx.save();
          // Translate to the center of the destination slot
          stripCtx.translate(dx + outPieceSize / 2, dy + outPieceSize / 2);
          // Rotate 90 degrees counter-clockwise (Negative PI/2)
          stripCtx.rotate(-Math.PI / 2);
          // Draw the image piece centered at the new origin
          stripCtx.drawImage(
            img,
            sx, sy, pieceSize, pieceSize,
            -outPieceSize / 2, -outPieceSize / 2, outPieceSize, outPieceSize
          );
          stripCtx.restore();
        } else {
          // Normal draw for other segments
          stripCtx.drawImage(img, sx, sy, pieceSize, pieceSize, dx, dy, outPieceSize, outPieceSize);
        }
      });

      // Draw Center Piece (Row 1, Col 1) - No rotation requested for background
      const csx = offsetX + pieceSize;
      const csy = offsetY + pieceSize;
      centerCtx.drawImage(img, csx, csy, pieceSize, pieceSize, 0, 0, outPieceSize, outPieceSize);

      resolve({
        edgeStrip: stripCanvas.toDataURL('image/png', 1.0),
        centerPiece: centerCanvas.toDataURL('image/png', 1.0)
      });
    };

    img.onerror = () => reject(new Error("Failed to load image."));
    
    if (!imageSrc.startsWith('data:')) {
      img.crossOrigin = "anonymous";
    }
    img.src = imageSrc;
  });
};
