import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export interface LightboxImage {
  src: string;
  alt?: string;
}

interface ImageLightboxProps {
  image: LightboxImage | null;
  onClose: () => void;
}

/** 文章正文图片与 Mermaid 流程图点击全屏放大灯箱（支持 ESC 关闭） */
export function ImageLightbox({ image, onClose }: ImageLightboxProps) {
  useEffect(() => {
    if (!image) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [image, onClose]);

  return (
    <AnimatePresence>
      {image && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8 cursor-zoom-out"
          role="dialog"
          aria-modal="true"
          aria-label={image.alt || '图片大图预览'}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭大图预览"
            className="fixed top-5 right-5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <motion.img
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            src={image.src}
            alt={image.alt || '大图预览'}
            onClick={(e) => e.stopPropagation()}
            className="max-w-[94vw] max-h-[84vh] object-contain rounded-2xl bg-white/95 dark:bg-slate-900/95 p-2 shadow-2xl cursor-default"
          />

          {image.alt && (
            <p className="mt-3 text-xs sm:text-sm text-white/80 text-center max-w-2xl truncate">
              {image.alt}
            </p>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
