import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  ArrowUpRight,
  Camera,
  CameraOff,
  CheckCircle2,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Upload,
  Wifi,
} from 'lucide-react';
import { analyzeUrl } from '../engines/urlAnalyzer';
import type { RiskLevel, SessionScanEvent, UrlScanResult } from '../types/security';
import { RiskGauge } from './RiskGauge';

interface QrScannerModuleProps {
  onScanRecorded: (event: Omit<SessionScanEvent, 'id' | 'timestamp'>) => void;
  onInspectUrl: (url: string) => void;
  onOpenWebsiteChecker: (url: string) => void;
}

type QrPayloadType =
  | 'Website URL'
  | 'Dangerous Script / Data URI'
  | 'Wi-Fi Configuration'
  | 'SMS / Phone Trigger'
  | 'Email Trigger'
  | 'Crypto Payment'
  | 'Plain Text';

interface QrAnalysisReport {
  rawPayload: string;
  payloadType: QrPayloadType;
  riskScore: number;
  riskLevel: RiskLevel;
  verdictLabel: string;
  summary: string;
  urlReport: UrlScanResult | null;
  findings: Array<{
    title: string;
    severity: 'info' | 'warning' | 'danger';
    explanation: string;
  }>;
  recommendations: string[];
  previewImageUrl: string | null;
}

const SAMPLE_QR_SCENARIOS = [
  {
    id: 'parking-quish',
    label: 'Parking Meter Quishing',
    subtitle: 'Shortened fake fee link',
    payload: 'http://bit.ly/city-parking-pay-fine?ticket=49102',
  },
  {
    id: 'mfa-quish',
    label: 'Fake Microsoft MFA QR',
    subtitle: 'Typosquatted credential link',
    payload: 'https://login.rnicrosoft-mfa-verify.xyz/auth/reset-token',
  },
  {
    id: 'rogue-wifi',
    label: 'Rogue Open Wi-Fi QR',
    subtitle: 'Unencrypted hotspot join',
    payload: 'WIFI:T:nopass;S:Free_Airport_VIP_WiFi;P:;;',
  },
  {
    id: 'safe-wiki',
    label: 'Official Wikipedia QR',
    subtitle: 'Clean HTTPS link',
    payload: 'https://en.wikipedia.org/wiki/Phishing',
  },
];

function evaluateQrPayload(rawPayload: string, previewImageUrl: string | null): QrAnalysisReport {
  const payload = rawPayload.trim();
  const lower = payload.toLowerCase();

  // 1. Dangerous URI schemes
  if (/^(javascript:|data:|vbscript:|file:)/i.test(payload)) {
    return {
      rawPayload: payload,
      payloadType: 'Dangerous Script / Data URI',
      riskScore: 95,
      riskLevel: 'high',
      verdictLabel: 'High Risk — Executable Script URI',
      summary:
        'This QR code contains a non-web script or data URI that can be abused to execute malicious code or inject deceptive content.',
      urlReport: null,
      findings: [
        {
          title: 'Unsafe URI scheme embedded in QR code',
          severity: 'danger',
          explanation:
            'Legitimate QR codes should never contain javascript:, data:, or file: schemes.',
        },
      ],
      recommendations: [
        'Do not open or copy this payload into a browser address bar.',
        'Report physical stickers displaying this QR code to facility staff.',
      ],
      previewImageUrl,
    };
  }

  // 2. Direct Website URL
  if (/^https?:\/\//i.test(payload) || /^www\./i.test(payload)) {
    const urlReport = analyzeUrl(payload);
    return {
      rawPayload: payload,
      payloadType: 'Website URL',
      riskScore: urlReport.riskScore,
      riskLevel: urlReport.riskLevel,
      verdictLabel: urlReport.verdictLabel,
      summary: urlReport.summary,
      urlReport,
      findings: urlReport.findings.map((f) => ({
        title: f.title,
        severity: f.severity,
        explanation: f.explanation,
      })),
      recommendations: [
        'Preview decoded QR URLs before opening them — attackers frequently place malicious QR stickers over legitimate signs.',
        ...urlReport.recommendations,
      ],
      previewImageUrl,
    };
  }

  // 3. Wi-Fi Network Configuration (WIFI:T:...;S:...;P:...;;)
  if (lower.startsWith('wifi:')) {
    const ssidMatch = payload.match(/S:([^;]*)/i);
    const typeMatch = payload.match(/T:([^;]*)/i);
    const ssid = ssidMatch?.[1] || 'Unknown SSID';
    const encryption = (typeMatch?.[1] || 'nopass').toUpperCase();
    const isUnencrypted = encryption === 'NOPASS' || encryption === '' || encryption === 'WEP';

    return {
      rawPayload: payload,
      payloadType: 'Wi-Fi Configuration',
      riskScore: isUnencrypted ? 72 : 35,
      riskLevel: isUnencrypted ? 'high' : 'low',
      verdictLabel: isUnencrypted
        ? 'High Risk — Unencrypted Wi-Fi Auto-Join'
        : 'Caution — Wi-Fi Network Auto-Join',
      summary: isUnencrypted
        ? `This QR code automatically connects your device to an unencrypted network ("${ssid}"). Attackers use rogue hotspots ("Evil Twins") to intercept traffic or inject fake login portals.`
        : `This QR code configures a Wi-Fi connection to "${ssid}" (${encryption}). Confirm the network name directly with the venue before joining.`,
      urlReport: null,
      findings: [
        {
          title: `Target SSID: "${ssid}" (${encryption})`,
          severity: isUnencrypted ? 'danger' : 'warning',
          explanation: isUnencrypted
            ? 'Open or WEP Wi-Fi networks offer no effective encryption against local eavesdropping or captive-portal credential theft.'
            : 'Joining unknown Wi-Fi networks via QR codes can route your DNS and internet traffic through an untrusted router.',
        },
      ],
      recommendations: [
        'Verify the exact Wi-Fi SSID with venue staff before connecting.',
        'Use cellular data or a trusted VPN when signing into banking or email accounts in public places.',
      ],
      previewImageUrl,
    };
  }

  // 4. SMS or Phone trigger
  if (/^(smsto:|sms:|tel:)/i.test(payload)) {
    return {
      rawPayload: payload,
      payloadType: 'SMS / Phone Trigger',
      riskScore: 55,
      riskLevel: 'suspicious',
      verdictLabel: 'Suspicious — Automated SMS or Call Trigger',
      summary:
        'This QR code pre-fills an outbound SMS message or phone call. Attackers abuse SMS triggers for premium-rate toll fraud or SIM/account confirmation scams.',
      urlReport: null,
      findings: [
        {
          title: 'Pre-filled telecom action detected',
          severity: 'warning',
          explanation:
            'Verify the destination phone number and message text carefully before confirming send or dial.',
        },
      ],
      recommendations: [
        'Never send pre-filled SMS codes to unfamiliar shortcodes or international numbers.',
      ],
      previewImageUrl,
    };
  }

  // 5. Email trigger
  if (lower.startsWith('mailto:')) {
    return {
      rawPayload: payload,
      payloadType: 'Email Trigger',
      riskScore: 25,
      riskLevel: 'low',
      verdictLabel: 'Caution — Pre-Filled Email Action',
      summary:
        'This QR code opens a pre-addressed email draft. Verify the recipient domain before sending any personal or account details.',
      urlReport: null,
      findings: [
        {
          title: 'Mailto link embedded in QR code',
          severity: 'info',
          explanation: 'Check the exact recipient domain to ensure it belongs to the expected organization.',
        },
      ],
      recommendations: [
        'Confirm the recipient email domain matches the organization official website.',
      ],
      previewImageUrl,
    };
  }

  // 6. Crypto Payment
  if (/^(bitcoin:|ethereum:|solana:|upi:\/\/)/i.test(payload)) {
    return {
      rawPayload: payload,
      payloadType: 'Crypto Payment',
      riskScore: 62,
      riskLevel: 'suspicious',
      verdictLabel: 'Suspicious — Direct Payment URI',
      summary:
        'This QR code initiates a direct wallet or payment transfer. Tampered payment QR stickers are commonly used to divert payments to an attacker wallet.',
      urlReport: null,
      findings: [
        {
          title: 'Irreversible payment address embedded',
          severity: 'warning',
          explanation:
            'Verify the payee name and destination address directly with the merchant before authorizing any payment.',
        },
      ],
      recommendations: [
        'Inspect physical payment stands for pasted-over stickers and verify the merchant name on your payment screen.',
      ],
      previewImageUrl,
    };
  }

  // 7. Plain text (check if a URL is embedded inside text)
  const embeddedUrlMatch = payload.match(/https?:\/\/[^\s]+/i);
  if (embeddedUrlMatch) {
    const urlReport = analyzeUrl(embeddedUrlMatch[0]);
    return {
      rawPayload: payload,
      payloadType: 'Website URL',
      riskScore: urlReport.riskScore,
      riskLevel: urlReport.riskLevel,
      verdictLabel: urlReport.verdictLabel,
      summary: `Plain text QR code containing an embedded URL (${embeddedUrlMatch[0]}). ${urlReport.summary}`,
      urlReport,
      findings: urlReport.findings.map((f) => ({
        title: f.title,
        severity: f.severity,
        explanation: f.explanation,
      })),
      recommendations: urlReport.recommendations,
      previewImageUrl,
    };
  }

  return {
    rawPayload: payload,
    payloadType: 'Plain Text',
    riskScore: 5,
    riskLevel: 'safe',
    verdictLabel: 'Low Risk — Plain Text Payload',
    summary:
      'This QR code contains plain text with no URLs, network auto-join directives, or script schemes.',
    urlReport: null,
    findings: [
      {
        title: 'No actionable URL or script detected',
        severity: 'info',
        explanation: 'Plain text QR codes cannot navigate your browser automatically.',
      },
    ],
    recommendations: [
      'Even for plain text, never call unfamiliar support numbers or enter OTP codes requested inside a message.',
    ],
    previewImageUrl,
  };
}

export function QrScannerModule({
  onScanRecorded,
  onInspectUrl,
  onOpenWebsiteChecker,
}: QrScannerModuleProps) {
  const [report, setReport] = useState<QrAnalysisReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [sampleThumbs, setSampleThumbs] = useState<Record<string, string>>({});

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const scanCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraCaptureInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setCameraStarting(false);
  }, []);

  const decodeImageDataUrl = useCallback(
    (dataUrl: string, record: boolean) => {
      setError(null);
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          if (canvas.width <= 0 || canvas.height <= 0) {
            setError('Selected image has invalid dimensions and could not be scanned.');
            return;
          }
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) {
            setError('Unable to initialize local image decoder canvas.');
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'attemptBoth',
          });

          if (!decoded || !decoded.data) {
            setReport(null);
            setError('No readable QR code was found in that image. Try a clearer, well-lit QR image.');
            return;
          }

          const analysis = evaluateQrPayload(decoded.data, dataUrl);
          setReport(analysis);
          if (record) {
            onScanRecorded({
              module: 'QR Scanner',
              target: analysis.urlReport
                ? analysis.urlReport.characteristics.hostname
                : `${analysis.payloadType}: ${analysis.rawPayload.slice(0, 32)}`,
              riskLevel: analysis.riskLevel,
              score: analysis.riskScore,
            });
          }
        } catch {
          setReport(null);
          setError('Could not decode or analyze the QR payload from that image.');
        }
      };
      img.onerror = () => {
        setError('Could not read the selected image file. Please upload a PNG, JPG, or WebP image.');
      };
      img.src = dataUrl;
    },
    [onScanRecorded]
  );

  // Generate real scannable sample QR images on mount & run default first sample
  useEffect(() => {
    let active = true;
    (async () => {
      const thumbs: Record<string, string> = {};
      for (const sample of SAMPLE_QR_SCENARIOS) {
        try {
          thumbs[sample.id] = await QRCode.toDataURL(sample.payload, {
            width: 240,
            margin: 2,
            color: { dark: '#0F172A', light: '#FFFFFF' },
          });
        } catch {
          // Ignore individual sample failure
        }
      }
      if (!active) return;
      setSampleThumbs(thumbs);
      const firstThumb = thumbs[SAMPLE_QR_SCENARIOS[0].id];
      if (firstThumb) {
        decodeImageDataUrl(firstThumb, false);
      }
    })();
    return () => {
      active = false;
      stopCamera();
    };
  }, [decodeImageDataUrl, stopCamera]);

  const startCamera = async (requestedFacing: 'environment' | 'user' = facingMode) => {
    stopCamera();
    setError(null);
    setCameraStarting(true);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStarting(false);
      setError(
        'Live camera streaming is unavailable in this browser context. Use "Take Camera Photo" or upload a QR image instead.'
      );
      return;
    }

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: requestedFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch {
        // Fallback to any available webcam when exact constraints are unsupported
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      streamRef.current = stream;
      setFacingMode(requestedFacing);
      setCameraActive(true);
      setCameraStarting(false);
    } catch (err) {
      setCameraStarting(false);
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setError(
          'Camera permission was denied. Click the camera/lock icon in your browser address bar to allow camera access, or use "Take Camera Photo" below.'
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setError('No camera device was detected on this system. Use "Choose Image File" to scan a QR screenshot.');
      } else if (name === 'NotReadableError' || name === 'TrackStartError') {
        setError('Your camera appears to be in use by another application. Close other video apps and try again.');
      } else {
        setError(
          'Could not start live camera stream in this preview window. Try "Take Camera Photo" or open the app URL in a dedicated browser tab.'
        );
      }
    }
  };

  const captureCurrentVideoFrame = () => {
    try {
      const video = videoRef.current;
      if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;
      if (!scanCanvasRef.current) {
        scanCanvasRef.current = document.createElement('canvas');
      }
      const canvas = scanCanvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth',
      });
      if (decoded && decoded.data) {
        const snapshot = canvas.toDataURL('image/png');
        const analysis = evaluateQrPayload(decoded.data, snapshot);
        setReport(analysis);
        onScanRecorded({
          module: 'QR Scanner',
          target: analysis.urlReport
            ? analysis.urlReport.characteristics.hostname
            : `${analysis.payloadType}: ${analysis.rawPayload.slice(0, 32)}`,
          riskLevel: analysis.riskLevel,
          score: analysis.riskScore,
        });
        stopCamera();
      } else {
        setError('No QR code detected in the current frame — hold the QR code closer and steady inside the frame.');
      }
    } catch {
      setError('Unable to decode the captured camera frame. Try again or upload a QR photo.');
    }
  };

  useEffect(() => {
    if (!cameraActive || !streamRef.current || !videoRef.current) return;
    const video = videoRef.current;
    video.srcObject = streamRef.current;
    video.play().catch(() => {});

    let lastScanTime = 0;
    const tick = (now: number) => {
      if (!videoRef.current || !streamRef.current) return;
      if (now - lastScanTime >= 160 && video.readyState >= video.HAVE_CURRENT_DATA && video.videoWidth > 0 && video.videoHeight > 0) {
        lastScanTime = now;
        try {
          if (!scanCanvasRef.current) {
            scanCanvasRef.current = document.createElement('canvas');
          }
          const canvas = scanCanvasRef.current;
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
              inversionAttempts: 'attemptBoth',
            });
            if (decoded && decoded.data) {
              const snapshot = canvas.toDataURL('image/png');
              const analysis = evaluateQrPayload(decoded.data, snapshot);
              setReport(analysis);
              onScanRecorded({
                module: 'QR Scanner',
                target: analysis.urlReport
                  ? analysis.urlReport.characteristics.hostname
                  : `${analysis.payloadType}: ${analysis.rawPayload.slice(0, 32)}`,
                riskLevel: analysis.riskLevel,
                score: analysis.riskScore,
              });
              stopCamera();
              return;
            }
          }
        } catch {
          // Skip transient frame decode errors and continue scanning
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [cameraActive, onScanRecorded, stopCamera]);

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (PNG, JPG, WebP, or GIF) containing a QR code.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        decodeImageDataUrl(reader.result, true);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Module 9 · Quishing Defense
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
          QR Code Phishing (&ldquo;Quishing&rdquo;) Scanner
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          Upload a QR image or scan live with your camera to safely decode its hidden destination
          locally and automatically run phishing URL and rogue Wi-Fi checks before ever opening it.
        </p>
      </div>

      {/* Upload + Camera + Sample QR Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Scan or Upload QR Code
            </h2>
            <div className="flex items-center gap-2">
              {cameraActive && (
                <button
                  type="button"
                  onClick={() => startCamera(facingMode === 'environment' ? 'user' : 'environment')}
                  className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Flip Camera
                </button>
              )}
              <button
                type="button"
                disabled={cameraStarting}
                onClick={() => (cameraActive ? stopCamera() : startCamera(facingMode))}
                className={`h-9 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
                  cameraActive
                    ? 'bg-red-600 hover:bg-red-500 text-white'
                    : 'bg-sky-600 hover:bg-sky-500 text-white'
                }`}
              >
                {cameraActive ? (
                  <>
                    <CameraOff className="w-3.5 h-3.5" />
                    Stop Camera
                  </>
                ) : (
                  <>
                    <Camera className="w-3.5 h-3.5" />
                    {cameraStarting ? 'Requesting Camera...' : 'Start Live Camera'}
                  </>
                )}
              </button>
            </div>
          </div>

          {cameraActive ? (
            <div className="space-y-2.5">
              <div className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 aspect-video flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-44 h-44 border-2 border-sky-400 rounded-lg" />
                </div>
                <p className="absolute bottom-2.5 inset-x-0 text-center text-xs font-medium text-white drop-shadow">
                  Scanning live · Center QR code inside the frame
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Camera active ({facingMode === 'environment' ? 'Rear / Default' : 'Front'})</span>
                <button
                  type="button"
                  onClick={captureCurrentVideoFrame}
                  className="text-sky-600 dark:text-sky-400 font-semibold hover:underline cursor-pointer"
                >
                  Capture Frame Now
                </button>
              </div>
            </div>
          ) : (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileChange(e.dataTransfer.files?.[0]);
              }}
              className="flex-1 min-h-44 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 p-6 flex flex-col items-center justify-center text-center gap-3"
            >
              <Upload className="w-6 h-6 text-slate-400" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  Drop a QR screenshot or scan using your camera
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  PNG, JPG, or WebP · Decoded 100% locally without opening the link
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  handleFileChange(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <input
                ref={cameraCaptureInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  handleFileChange(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-9 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  Choose Image File
                </button>
                <button
                  type="button"
                  onClick={() => cameraCaptureInputRef.current?.click()}
                  className="h-9 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Take Camera Photo
                </button>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg p-3"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Sample Real Scannable QR Cards */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Test Realistic Quishing QR Samples
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Click any generated QR code below to decode its pixels locally and inspect the threat report
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {SAMPLE_QR_SCENARIOS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  stopCamera();
                  const thumb = sampleThumbs[sample.id];
                  if (thumb) decodeImageDataUrl(thumb, true);
                }}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 hover:border-sky-500 dark:hover:border-sky-500 p-3 text-left flex items-center gap-3 transition-colors cursor-pointer"
              >
                <div className="w-14 h-14 rounded-md bg-white p-1 border border-slate-200 shrink-0 flex items-center justify-center">
                  {sampleThumbs[sample.id] ? (
                    <img
                      src={sampleThumbs[sample.id]}
                      alt={`${sample.label} QR code`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <QrCode className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {sample.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {sample.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Decoded QR Report */}
      {report && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-3 flex flex-col items-center justify-center gap-3 lg:border-r lg:border-slate-200 dark:lg:border-slate-800 lg:pr-6">
                <RiskGauge
                  score={report.riskScore}
                  label={
                    report.riskLevel === 'high'
                      ? 'High Risk QR'
                      : report.riskLevel === 'suspicious'
                        ? 'Suspicious QR'
                        : report.riskLevel === 'low'
                          ? 'Caution'
                          : 'Low Risk'
                  }
                  riskLevel={report.riskLevel}
                />
              </div>

              <div className="lg:col-span-9 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>Decoded Payload Type:</span>
                    <strong className="text-slate-900 dark:text-slate-100 font-medium">
                      {report.payloadType}
                    </strong>
                  </div>

                  {report.urlReport && (
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <button
                        type="button"
                        onClick={() => onInspectUrl(report.urlReport!.rawUrl)}
                        className="font-medium text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Full URL Report
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenWebsiteChecker(report.urlReport!.normalizedUrl)}
                        className="font-medium text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Live TLS &amp; Headers
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  {report.payloadType === 'Wi-Fi Configuration' ? (
                    <Wifi className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  ) : report.riskLevel === 'safe' ? (
                    <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : report.riskLevel === 'high' ? (
                    <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  )}
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                    {report.verdictLabel}
                  </h2>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {report.summary}
                </p>

                <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Decoded Raw Payload (Displayed Safely — Not Opened)
                  </p>
                  <p className="font-mono text-xs text-slate-900 dark:text-slate-100 break-all">
                    {report.rawPayload}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Security Analysis Breakdown
                </h3>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {report.findings.map((f, idx) => (
                  <div key={idx} className="p-5 space-y-1">
                    <div className="flex items-center gap-2">
                      {f.severity === 'danger' ? (
                        <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                      ) : f.severity === 'warning' ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {f.title}
                      </p>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 pl-6 leading-relaxed">
                      {f.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Quishing Safety Tips
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                {report.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="font-mono font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
