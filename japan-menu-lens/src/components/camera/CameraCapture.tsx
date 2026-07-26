'use client';

import { useRef, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Camera, X } from 'lucide-react';

interface Props {
  onCapture: (file: File) => void;
  onClose: () => void;
}

export default function CameraCapture({ onCapture, onClose }: Props) {
  const t = useTranslations('upload');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setStreaming(true);
      }
    } catch {
      setError('Camera access denied. Please use the upload option instead.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setStreaming(false);
  }, []);

  const handleCapture = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
        stopCamera();
        onCapture(file);
      },
      'image/jpeg',
      0.9
    );
  }, [onCapture, stopCamera]);

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      <div className="flex items-center justify-between p-4 bg-black/80">
        <span className="text-white font-medium text-sm">{t('title')}</span>
        <button
          onClick={handleClose}
          className="p-2 rounded-full text-white hover:bg-white/20 min-w-[44px] min-h-[44px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-white"
          aria-label="Close camera"
        >
          <X size={22} aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 relative flex items-center justify-center">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          playsInline
          muted
          aria-label="Camera viewfinder"
        />
        <canvas ref={canvasRef} className="hidden" />

        {!streaming && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <button
              onClick={startCamera}
              className="flex flex-col items-center gap-3 px-8 py-5 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-white"
              aria-label="Start camera"
            >
              <Camera size={40} aria-hidden="true" />
              <span className="text-sm font-medium">Tap to start camera</span>
            </button>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 p-8">
            <p className="text-white text-center text-sm">{error}</p>
          </div>
        )}
      </div>

      {streaming && (
        <div className="p-6 bg-black/80 flex justify-center">
          <button
            onClick={handleCapture}
            className="w-20 h-20 rounded-full bg-white border-4 border-gray-400 hover:bg-gray-100 transition-colors focus:outline-none focus:ring-4 focus:ring-white"
            aria-label="Take photo"
          />
        </div>
      )}
    </div>
  );
}
