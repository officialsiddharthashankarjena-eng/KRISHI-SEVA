import { Dispatch, SetStateAction, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Camera,
  ImagePlus,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ChatMessage, ConsultationRecord, SavedRecommendation } from '../types/krishi';
import { INDIAN_LANGUAGES, getLanguageByCode } from '../data/translations';
import { compressImageToDataUrl, safeParseJsonResponse, speakTextWithFallback, stopActiveSpeech } from '../utils/media';
import { FormattedMessage } from './FormattedMessage';

interface KrishiSakhaChatProps {
  languageCode: string;
  onChangeLanguage: (code: string) => void;
  locationLabel: string;
  farmerContext: string;
  messages: ChatMessage[];
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>;
  onResetChat: () => void;
  initialPrompt?: string | null;
  onConsumeInitialPrompt?: () => void;
  onSaveConsultation: (record: ConsultationRecord) => void;
  onSaveOffline: (rec: SavedRecommendation) => void;
}

const STARTER_PROMPTS = [
  'My wheat leaves are turning yellow after first irrigation. What is the cause and exact next step?',
  'How much Urea (46% N) do I need per acre to supply 25 kg of Nitrogen, and when should I apply it?',
  'How do I prepare 5% Neem Seed Kernel Extract (NSKE) at home and use it safely against pests?',
  'Explain Kisan Credit Card (KCC) interest benefits and PMFBY crop insurance claim rules.',
  'How should I feed a lactating dairy cow/buffalo and prevent mastitis naturally?',
];

export function KrishiSakhaChat({
  languageCode,
  onChangeLanguage,
  locationLabel,
  farmerContext,
  messages,
  setMessages,
  onResetChat,
  initialPrompt,
  onConsumeInitialPrompt,
  onSaveConsultation,
  onSaveOffline,
}: KrishiSakhaChatProps) {
  const activeLang = getLanguageByCode(languageCode);
  const [input, setInput] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [failedQuestion, setFailedQuestion] = useState<{ text: string; image?: string } | null>(null);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [builderCrop, setBuilderCrop] = useState('Wheat');
  const [builderIssue, setBuilderIssue] = useState('Yellowing leaves');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const consumedInitialRef = useRef<string | null>(null);

  const handleImagePick = async (file?: File) => {
    if (!file) return;
    setErrorBanner(null);
    try {
      const compressed = await compressImageToDataUrl(file);
      setAttachedImage(compressed);
    } catch (e) {
      setErrorBanner(e instanceof Error ? e.message : 'Unable to process image.');
    }
  };

  const toggleVoiceRecording = async () => {
    setErrorBanner(null);
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorBanner('Microphone recording is not supported on this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 400) return;

        setIsTranscribing(true);
        try {
          const reader = new FileReader();
          const dataUrl: string = await new Promise((resolve, reject) => {
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () => reject(new Error('Failed to read audio recording.'));
            reader.readAsDataURL(blob);
          });

          const res = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: dataUrl,
              mimeType: blob.type || 'audio/webm',
              language: activeLang.name,
            }),
          });
          const data = await safeParseJsonResponse<{ transcript?: string; error?: string }>(
            res,
            'Voice transcription failed.'
          );
          if (!res.ok) {
            throw new Error(data.error || 'Voice transcription failed.');
          }
          if (data.transcript) {
            setInput((prev) => (prev ? `${prev} ${data.transcript}` : data.transcript!));
          }
        } catch (err) {
          setErrorBanner(
            err instanceof Error ? err.message : 'Could not transcribe audio. Please type your question.'
          );
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      setErrorBanner('Microphone permission denied. Please allow mic access or type your question.');
    }
  };

  const sendMessagesToApi = async (
    historyForServer: ChatMessage[],
    questionText: string,
    imageForReq?: string
  ) => {
    setIsSending(true);
    setErrorBanner(null);
    setFailedQuestion(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyForServer.map((m) => ({ role: m.role, text: m.text })),
          language: activeLang.name,
          locationContext: locationLabel,
          farmerContext,
          imageBase64: imageForReq || undefined,
        }),
      });

      const data = await safeParseJsonResponse<{ reply?: string; error?: string; code?: string }>(
        res,
        'Unable to reach KRISHI SAKHA.'
      );
      if (!res.ok) {
        throw new Error(data.error || 'Unable to reach KRISHI SAKHA.');
      }

      const replyText = data.reply || 'No response received.';
      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: replyText,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);

      onSaveConsultation({
        id: `con-${Date.now()}`,
        date: new Date().toISOString(),
        language: activeLang.name,
        question: questionText,
        answer: replyText,
      });
    } catch (err) {
      setFailedQuestion({ text: questionText, image: imageForReq });
      setErrorBanner(
        err instanceof Error ? err.message : 'KRISHI SAKHA could not respond right now.'
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleSend = async (overrideText?: string) => {
    if (isSending) return;
    const query = (overrideText ?? input).trim();
    if (!query && !attachedImage) return;

    const questionText =
      query ||
      'Please scan and analyze this uploaded image carefully (read any visible text, numbers, labels, or plant/soil symptoms) and solve or explain what is shown.';
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: questionText,
      imagePreview: attachedImage || undefined,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    const currentImage = attachedImage;
    setAttachedImage(null);

    await sendMessagesToApi(nextMessages, questionText, currentImage || undefined);
  };

  const handleRetryFailed = async () => {
    if (!failedQuestion || isSending) return;
    await sendMessagesToApi(messages, failedQuestion.text, failedQuestion.image);
  };

  const handleToggleSpeech = async (msg: ChatMessage) => {
    if (speakingMessageId === msg.id) {
      stopActiveSpeech();
      setSpeakingMessageId(null);
      return;
    }
    await speakTextWithFallback(
      msg.text,
      activeLang.name,
      activeLang.bcp47,
      () => setSpeakingMessageId(msg.id),
      () => setSpeakingMessageId(null)
    );
  };

  const handleSaveOfflineMsg = (msg: ChatMessage) => {
    onSaveOffline({
      id: `save-${Date.now()}`,
      date: new Date().toISOString(),
      source: 'KRISHI SAKHA',
      title: `KRISHI SAKHA Advice (${activeLang.name})`,
      content: msg.text,
    });
    setSavedNoticeId(msg.id);
    setTimeout(() => setSavedNoticeId(null), 2500);
  };

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTo({
        top: chatScrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages.length, isSending]);

  useEffect(() => {
    if (initialPrompt && consumedInitialRef.current !== initialPrompt) {
      consumedInitialRef.current = initialPrompt;
      void handleSend(initialPrompt);
      onConsumeInitialPrompt?.();
    } else if (!initialPrompt) {
      consumedInitialRef.current = null;
    }
  }, [initialPrompt]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Header & Language Strip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#14532D]/12 mb-6">
        <div>
          <p className="text-xs font-semibold text-[#65A30D] mb-1">
            24/7 Virtual Agricultural Companion
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight">
            KRISHI SAKHA AI Assistant
          </h1>
          <p className="text-sm text-[#1F2937]/75 mt-1">
            Ask by voice, text, or plant photo. Active context: {locationLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="sakha-lang" className="text-xs font-semibold text-[#14532D]">
              Language:
            </label>
            <select
              id="sakha-lang"
              value={languageCode}
              onChange={(e) => onChangeLanguage(e.target.value)}
              className="bg-white border border-[#14532D]/25 rounded-lg px-3 py-2 text-sm font-medium text-[#1F2937] min-h-[42px]"
            >
              {INDIAN_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => {
              setErrorBanner(null);
              setFailedQuestion(null);
              onResetChat();
            }}
            className="px-3 py-2 bg-white border border-[#14532D]/20 text-[#14532D] text-xs font-semibold rounded-lg hover:bg-[#14532D]/5 inline-flex items-center gap-1.5 cursor-pointer min-h-[42px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Chat</span>
          </button>
        </div>
      </div>

      {errorBanner && (
        <div
          role="alert"
          className="mb-5 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-sm flex flex-wrap items-center gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
          <div className="flex-1 min-w-[200px]">
            <p className="font-semibold">Temporary Service Notice</p>
            <p className="mt-0.5 text-xs sm:text-sm">{errorBanner}</p>
          </div>
          {failedQuestion && (
            <button
              type="button"
              disabled={isSending}
              onClick={handleRetryFailed}
              className="px-3.5 py-2 bg-[#14532D] text-[#FAFAF0] text-xs font-semibold rounded-lg hover:bg-[#166534] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Question</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            aria-label="Dismiss notice"
            className="p-1 text-amber-800 hover:text-amber-950 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Main Conversation Area */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#14532D]/12 flex flex-col min-h-[540px] max-h-[74vh]">
          <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            {messages.map((m, msgIdx) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#14532D] text-[#FAFAF0] whitespace-pre-wrap'
                      : 'bg-[#F4F6EA] border border-[#14532D]/10 text-[#1F2937]'
                  }`}
                >
                  {m.imagePreview && (
                    <img
                      src={m.imagePreview}
                      alt="Uploaded crop specimen"
                      className="max-h-52 rounded-lg mb-3 border border-white/20 object-cover"
                    />
                  )}
                  {m.role === 'assistant' ? <FormattedMessage text={m.text} /> : <div>{m.text}</div>}
                </div>

                {m.role === 'assistant' && (
                  <div className="flex flex-wrap items-center gap-2.5 mt-2 px-1">
                    <button
                      type="button"
                      onClick={() => handleToggleSpeech(m)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] hover:text-[#65A30D] py-1 px-2 rounded hover:bg-[#14532D]/5 cursor-pointer"
                    >
                      {speakingMessageId === m.id ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" />
                          <span>Stop Audio</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Listen ({activeLang.nativeName})</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSaveOfflineMsg(m)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1F2937]/75 hover:text-[#14532D] py-1 px-2 rounded hover:bg-[#14532D]/5 cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{savedNoticeId === m.id ? 'Saved Offline' : 'Save Offline'}</span>
                    </button>

                    {m.id !== 'welcome' && msgIdx === messages.length - 1 && !isSending && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleSend('Please explain that in simpler, shorter step-by-step points for a field check.')
                          }
                          className="text-xs font-medium text-[#14532D] bg-[#FAFAF0] border border-[#14532D]/15 hover:border-[#14532D] px-2.5 py-1 rounded-md cursor-pointer"
                        >
                          Simpler Words
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleSend('What organic, neem, or natural control option can I try first?')
                          }
                          className="text-xs font-medium text-[#14532D] bg-[#FAFAF0] border border-[#14532D]/15 hover:border-[#14532D] px-2.5 py-1 rounded-md cursor-pointer"
                        >
                          Natural Alternative
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}

            {isSending && (
              <div className="flex items-center gap-2.5 text-sm text-[#14532D] bg-[#F4F6EA] px-4 py-3 rounded-xl w-fit">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>KRISHI SAKHA is preparing your step-by-step guidance...</span>
              </div>
            )}
          </div>

          {/* Composer */}
          <div className="p-3 sm:p-4 border-t border-[#14532D]/12 bg-[#FAFAF0] rounded-b-2xl">
            {attachedImage && (
              <div className="mb-3 flex items-center gap-3 bg-white p-2 rounded-lg border border-[#14532D]/15 w-fit">
                <img
                  src={attachedImage}
                  alt="Selected crop preview"
                  className="w-12 h-12 rounded object-cover"
                />
                <span className="text-xs text-[#1F2937]/80">Photo attached (compressed)</span>
                <button
                  type="button"
                  onClick={() => setAttachedImage(null)}
                  className="p-1 text-[#1F2937]/60 hover:text-red-700 cursor-pointer"
                  aria-label="Remove attached photo"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex flex-wrap sm:flex-nowrap items-end gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImagePick(e.target.files?.[0])}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleImagePick(e.target.files?.[0])}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Upload any crop, pest, soil, label, or question photo"
                className="p-3 rounded-xl bg-white border border-[#14532D]/20 text-[#14532D] hover:bg-[#14532D]/5 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
              >
                <ImagePlus className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                title="Scan with camera (crop, soil, bag label, or written question)"
                className="p-3 rounded-xl bg-white border border-[#14532D]/20 text-[#14532D] hover:bg-[#14532D]/5 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
              >
                <Camera className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={toggleVoiceRecording}
                disabled={isTranscribing}
                title={isRecording ? 'Stop recording' : 'Speak your question'}
                className={`p-3 rounded-xl border min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer transition-colors ${
                  isRecording
                    ? 'bg-red-600 border-red-700 text-white'
                    : 'bg-white border-[#14532D]/20 text-[#14532D] hover:bg-[#14532D]/5'
                }`}
              >
                {isTranscribing ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : isRecording ? (
                  <MicOff className="w-5 h-5" />
                ) : (
                  <Mic className="w-5 h-5" />
                )}
              </button>

              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={
                  isRecording
                    ? 'Listening... tap microphone again when finished speaking.'
                    : `Ask KRISHI SAKHA anything in ${activeLang.name} (crops, pests, fertilizer math, dairy, govt schemes, or general questions)...`
                }
                className="flex-1 bg-white border border-[#14532D]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#1F2937] focus:outline-none focus:border-[#14532D] resize-none"
              />

              <button
                type="button"
                disabled={isSending || (!input.trim() && !attachedImage)}
                onClick={() => handleSend()}
                className="px-5 py-3 bg-[#14532D] text-[#FAFAF0] font-semibold text-sm rounded-xl hover:bg-[#166534] disabled:opacity-45 min-h-[44px] inline-flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </div>
          </div>
        </div>

        {/* Side Column: 1-Tap Question Builder, Starter Prompts & Advisory Standards */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-2xl border border-[#14532D]/12 p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#14532D]">
              1-Tap Crop Question Builder
            </h2>
            <div>
              <span className="block text-xs font-semibold text-[#14532D] mb-1.5">1. Pick Crop</span>
              <div className="flex flex-wrap gap-1.5">
                {['Wheat', 'Paddy', 'Mustard', 'Tomato', 'Cotton', 'Potato'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setBuilderCrop(c)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      builderCrop === c
                        ? 'bg-[#14532D] text-[#FAFAF0]'
                        : 'bg-[#FAFAF0] border border-[#14532D]/15 text-[#14532D] hover:border-[#14532D]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="block text-xs font-semibold text-[#14532D] mb-1.5">2. Pick Issue</span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Yellowing leaves',
                  'Insect / borer attack',
                  'Fertilizer schedule',
                  'Irrigation timing',
                ].map((issue) => (
                  <button
                    key={issue}
                    type="button"
                    onClick={() => setBuilderIssue(issue)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      builderIssue === issue
                        ? 'bg-[#65A30D] text-white'
                        : 'bg-[#FAFAF0] border border-[#14532D]/15 text-[#14532D] hover:border-[#14532D]'
                    }`}
                  >
                    {issue}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              disabled={isSending}
              onClick={() =>
                handleSend(
                  `My ${builderCrop} crop is facing: ${builderIssue}. What are the likely causes, immediate actions, organic/IPM options, and follow-up checks?`
                )
              }
              className="w-full py-2.5 bg-[#EAB308] text-[#14532D] font-bold text-xs sm:text-sm rounded-xl hover:bg-[#FACC15] transition-colors cursor-pointer min-h-[42px]"
            >
              Ask About {builderCrop} · {builderIssue}
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-[#14532D]/12 p-5">
            <h2 className="font-display text-lg font-bold text-[#14532D] mb-3">
              Common Farmer Questions
            </h2>
            <div className="space-y-2.5">
              {STARTER_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="w-full text-left text-xs sm:text-sm p-3 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10 hover:border-[#14532D] text-[#1F2937] transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#F4F6EA] rounded-2xl border border-[#14532D]/12 p-5 text-xs text-[#1F2937]/80 space-y-2.5 leading-relaxed">
            <h3 className="font-display text-sm font-bold text-[#14532D]">
              How KRISHI SAKHA Guides You
            </h3>
            <p>
              Ask anything—crop diseases, soil & fertilizer calculations, dairy & livestock care, government welfare schemes, unit conversions, or everyday questions.
            </p>
            <p className="font-medium text-[#14532D]">
              For severe crop outbreaks, chemical pesticide calibration, or soil toxicity, verify directly with your district Krishi Vigyan Kendra (KVK) or call 1800-180-1551.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
