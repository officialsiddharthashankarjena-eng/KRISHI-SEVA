/**
 * Compresses an uploaded/captured image for low-bandwidth rural connections
 * while retaining sharp leaf/soil detail for AI visual inspection.
 */
export async function compressImageToDataUrl(
  file: File,
  maxDimension = 1280,
  quality = 0.84
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image format.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

let activeAudioElement: HTMLAudioElement | null = null;

export function stopActiveSpeech(): void {
  if (activeAudioElement) {
    activeAudioElement.pause();
    activeAudioElement.currentTime = 0;
    activeAudioElement = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakTextWithFallback(
  text: string,
  languageName: string,
  bcp47: string,
  onStart?: () => void,
  onEnd?: () => void
): Promise<{ usedFallback: boolean; error?: string }> {
  stopActiveSpeech();
  onStart?.();

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language: languageName }),
    });

    if (res.ok) {
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (data.audioBase64) {
        const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
        activeAudioElement = audio;
        audio.onended = () => {
          activeAudioElement = null;
          onEnd?.();
        };
        audio.onerror = () => {
          activeAudioElement = null;
          onEnd?.();
        };
        await audio.play();
        return { usedFallback: false };
      }
    }
  } catch {
    // Fall through to device Web Speech synthesis if offline or unavailable
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const clean = text.replace(/[#*_`>~]/g, '').slice(0, 1200);
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = bcp47;
    utterance.rate = 0.94;
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return { usedFallback: true };
  }

  onEnd?.();
  return { usedFallback: true, error: 'Audio playback is unavailable on this browser.' };
}
