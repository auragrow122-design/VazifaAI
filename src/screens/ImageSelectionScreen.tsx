import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, Image as ImageIcon, Send, Crown, RotateCcw } from 'lucide-react';
import type { Translations } from '../i18n/translations.ts';
import type { UsageInfo } from '../types.ts';

interface ImageSelectionScreenProps {
  t: Translations;
  usage: UsageInfo;
  onBack: () => void;
  onGoToVip: () => void;
  onSubmitImage: (params: {
    imageBase64: string;
    mimeType: string;
    previewUrl: string;
    note: string;
  }) => void;
}

function resizeAndEncodeFile(file: Blob): Promise<{
  base64: string;
  mimeType: string;
  previewUrl: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const maxSide = 1600;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const scale = maxSide / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressedUrl = canvas.toDataURL('image/jpeg', 0.86);
        const base64 = compressedUrl.replace(/^data:image\/jpeg;base64,/, '');
        resolve({
          base64,
          mimeType: 'image/jpeg',
          previewUrl: compressedUrl,
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function ImageSelectionScreen({
  t,
  usage,
  onBack,
  onGoToVip,
  onSubmitImage,
}: ImageSelectionScreenProps) {
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraFallbackInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [selectedImage, setSelectedImage] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
  } | null>(null);
  const [note, setNote] = useState('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraNotice, setCameraNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLimitReached = !usage.isVip && (usage.remainingToday ?? 0) <= 0;

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const encoded = await resizeAndEncodeFile(file);
      setSelectedImage(encoded);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load selected photo.');
    }
    e.target.value = '';
  };

  const handleOpenCamera = async () => {
    setError(null);
    setCameraNotice(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraNotice(t.cameraUnavailable);
      cameraFallbackInputRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch {
      setCameraNotice(t.cameraUnavailable);
      cameraFallbackInputRef.current?.click();
    }
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    const maxSide = 1600;
    let width = video.videoWidth;
    let height = video.videoHeight;
    if (width > maxSide || height > maxSide) {
      const scale = maxSide / Math.max(width, height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');
    stopCameraStream();
    setSelectedImage({
      base64,
      mimeType: 'image/jpeg',
      previewUrl: dataUrl,
    });
  };

  const handleSend = () => {
    if (!selectedImage || submitting || isLimitReached) return;
    setError(null);
    setSubmitting(true);
    stopCameraStream();
    onSubmitImage({
      imageBase64: selectedImage.base64,
      mimeType: selectedImage.mimeType,
      previewUrl: selectedImage.previewUrl,
      note,
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            stopCameraStream();
            onBack();
          }}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#262522] border border-[#E6E2D8] dark:border-[#35332F] text-sm font-medium text-[#191918] dark:text-[#F2EFE9] hover:bg-[#F3F1EC] dark:hover:bg-[#32302C] flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToChat}</span>
        </button>

        <div className="text-xs font-medium text-[#6B6860] dark:text-[#9C978E] font-mono tabular-nums">
          {usage.isVip
            ? t.unlimitedVip
            : `${t.remainingImages}: ${usage.remainingToday ?? 0}/${usage.dailyLimit ?? 4}`}
        </div>
      </div>

      {isLimitReached && (
        <div className="p-5 rounded-2xl bg-[#FFF7ED] dark:bg-[#2E2219] border border-[#F5D0B5] dark:border-[#5C3A24] space-y-3">
          <div className="flex items-start gap-3">
            <Crown className="w-5 h-5 text-[#C96442] dark:text-[#D97757] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-bold text-[#4A2511] dark:text-[#F2C3A3]">
                {t.quotaExceededTitle}
              </h2>
              <p className="text-sm text-[#7C3A1D] dark:text-[#DFDBD2] mt-1">
                {t.quotaExceededDesc}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToVip}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C96442] hover:bg-[#B85636] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            {t.upgradePrompt}
          </button>
        </div>
      )}

      {cameraNotice && (
        <div className="p-3.5 rounded-xl bg-[#F3F1EC] dark:bg-[#262522] border border-[#E6E2D8] dark:border-[#35332F] text-xs text-[#4B4842] dark:text-[#D5D0C5]">
          {cameraNotice}
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={cameraFallbackInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {cameraOpen && (
        <div className="bg-[#191817] rounded-3xl overflow-hidden border border-[#35332F]">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full max-h-[420px] object-cover bg-black"
          />
          <div className="p-4 flex items-center justify-between gap-3 bg-[#21201E]">
            <button
              type="button"
              onClick={stopCameraStream}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#32302C] hover:bg-[#3E3B36] text-[#F2EFE9] text-sm font-medium cursor-pointer whitespace-nowrap"
            >
              {t.cameraCancelBtn}
            </button>
            <button
              type="button"
              onClick={handleCapturePhoto}
              className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#C96442] hover:bg-[#B85636] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-4 h-4" />
              <span>{t.cameraCaptureBtn}</span>
            </button>
          </div>
        </div>
      )}

      {!cameraOpen && selectedImage ? (
        <div className="bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif-editorial text-xl font-semibold text-[#191918] dark:text-[#F2EFE9]">
              {t.previewTitle}
            </h2>
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#6B6860] dark:text-[#9C978E] hover:bg-[#F3F1EC] dark:hover:bg-[#32302C] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.chooseAnotherPhoto}</span>
            </button>
          </div>

          <div className="rounded-2xl overflow-hidden bg-[#FAF9F6] dark:bg-[#191817] border border-[#E6E2D8] dark:border-[#35332F] flex items-center justify-center max-h-[380px]">
            <img
              src={selectedImage.previewUrl}
              alt={t.previewTitle}
              referrerPolicy="no-referrer"
              className="max-h-[380px] w-auto object-contain"
            />
          </div>

          <div>
            <label
              htmlFor="image-note"
              className="block text-xs font-semibold text-[#4B4842] dark:text-[#D5D0C5] mb-1.5"
            >
              {t.previewNoteLabel}
            </label>
            <textarea
              id="image-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.previewNotePlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#191817] border border-[#E6E2D8] dark:border-[#35332F] text-sm text-[#191918] dark:text-[#F2EFE9] placeholder:text-[#9C978E] focus:outline-none focus:ring-2 focus:ring-[#C96442]"
            />
          </div>

          <button
            type="button"
            disabled={submitting || isLimitReached}
            onClick={handleSend}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#C96442] hover:bg-[#B85636] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            {submitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{t.solvingNow}</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>{t.sendToAiTutor}</span>
              </>
            )}
          </button>
        </div>
      ) : !cameraOpen ? (
        <div className="bg-white dark:bg-[#21201E] border border-[#E6E2D8] dark:border-[#35332F] rounded-3xl p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="font-serif-editorial text-2xl font-semibold text-[#191918] dark:text-[#F2EFE9]">
              {t.imageSelectTitle}
            </h1>
            <p className="text-sm text-[#6B6860] dark:text-[#9C978E] mt-1.5">
              {t.imageSelectSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              disabled={isLimitReached}
              onClick={() => galleryInputRef.current?.click()}
              className="min-h-[120px] p-5 rounded-2xl bg-[#FAF9F6] hover:bg-[#F3F1EC] dark:bg-[#191817] dark:hover:bg-[#282724] border border-[#E6E2D8] hover:border-[#C96442] dark:border-[#35332F] dark:hover:border-[#D97757] flex flex-col items-start justify-between gap-3 text-left transition-colors disabled:opacity-50 cursor-pointer"
            >
              <span className="w-11 h-11 rounded-xl bg-[#F3F1EC] dark:bg-[#282724] text-[#C96442] dark:text-[#D97757] flex items-center justify-center">
                <ImageIcon className="w-5 h-5" />
              </span>
              <span className="text-sm font-semibold text-[#191918] dark:text-[#F2EFE9]">
                {t.openGallery}
              </span>
            </button>

            <button
              type="button"
              disabled={isLimitReached}
              onClick={handleOpenCamera}
              className="min-h-[120px] p-5 rounded-2xl bg-[#FAF9F6] hover:bg-[#F3F1EC] dark:bg-[#191817] dark:hover:bg-[#282724] border border-[#E6E2D8] hover:border-[#C96442] dark:border-[#35332F] dark:hover:border-[#D97757] flex flex-col items-start justify-between gap-3 text-left transition-colors disabled:opacity-50 cursor-pointer"
            >
              <span className="w-11 h-11 rounded-xl bg-[#F3F1EC] dark:bg-[#282724] text-[#C96442] dark:text-[#D97757] flex items-center justify-center">
                <Camera className="w-5 h-5" />
              </span>
              <span className="text-sm font-semibold text-[#191918] dark:text-[#F2EFE9]">
                {t.openCamera}
              </span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
