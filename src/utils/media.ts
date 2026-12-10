/**
 * Compresses an uploaded/captured image for low-bandwidth rural connections
 * and proxy size limits while retaining sharp leaf/soil detail for AI inspection.
 */
export async function compressImageToDataUrl(
  file: File,
  maxDimension = 960,
  quality = 0.76
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image format. Please choose a JPG or PNG photo.'));
      img.onload = () => {
        const encode = (limit: number, q: number): string => {
          let { width, height } = img;
          if (width > limit || height > limit) {
            if (width >= height) {
              height = Math.round((height * limit) / width);
              width = limit;
            } else {
              width = Math.round((width * limit) / height);
              height = limit;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return String(reader.result);
          ctx.drawImage(img, 0, 0, width, height);
          return canvas.toDataURL('image/jpeg', q);
        };

        let result = encode(maxDimension, quality);
        if (result.length > 420_000) {
          result = encode(768, 0.62);
        }
        if (result.length > 420_000) {
          result = encode(640, 0.5);
        }
        resolve(result);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Safely parses an API JSON response without crashing with
 * "Unexpected token '<', <!DOCTYPE ... is not valid JSON" if a proxy returns HTML.
 */
export async function safeParseJsonResponse<T extends { error?: string }>(
  res: Response,
  fallbackError: string
): Promise<T> {
  const raw = await res.text();
  const trimmed = raw.trim();

  if (!trimmed) {
    if (!res.ok) {
      throw new Error(`${fallbackError} (HTTP ${res.status})`);
    }
    return {} as T;
  }

  if (trimmed.startsWith('<')) {
    if (res.status === 413) {
      throw new Error('The uploaded image is too large for the network connection. Please choose a smaller photo.');
    }
    throw new Error('The AI service is momentarily busy or restarting. Please tap Retry in a few seconds.');
  }

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    throw new Error(res.ok ? 'Received an unreadable response from the server. Please try again.' : `${fallbackError} (HTTP ${res.status})`);
  }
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
      const data = await safeParseJsonResponse<{ audioBase64?: string; mimeType?: string; error?: string }>(
        res,
        'Audio synthesis failed.'
      );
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
