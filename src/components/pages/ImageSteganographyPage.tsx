import React, { useState, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Lock, Unlock, Eye, EyeOff, ShieldCheck, Download, Upload, Copy, Check, Sparkles, Key, AlertTriangle, FileText } from 'lucide-react';

interface SteganographyPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

// Prefix header to verify presence of steganographic data: "SWIFT_STEGO_V1:"
const HEADER = 'SWIFT_STEGO_V1:';

// Helper: Convert string to UTF-8 byte array
function stringToBytes(str: string): Uint8Array {
  return new TextEncoder().encode(str);
}

// Helper: Convert UTF-8 byte array to string
function bytesToString(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes);
}

// WebCrypto PBKDF2 Key Derivation
async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

// WebCrypto AES-GCM Encrypt
async function encryptPayload(plainText: string, password?: string): Promise<Uint8Array> {
  if (!password) {
    const raw = stringToBytes(HEADER + 'PLAIN:' + plainText);
    return raw;
  }
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const encrypted = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    stringToBytes(plainText) as any
  );
  // Format: HEADER + "ENC:" + salt(16) + iv(12) + encrypted payload
  const encHeader = stringToBytes(HEADER + 'ENC:');
  const totalLength = encHeader.length + salt.length + iv.length + encrypted.byteLength;
  const result = new Uint8Array(totalLength);
  result.set(encHeader, 0);
  result.set(salt, encHeader.length);
  result.set(iv, encHeader.length + salt.length);
  result.set(new Uint8Array(encrypted), encHeader.length + salt.length + iv.length);
  return result;
}

// WebCrypto AES-GCM Decrypt
async function decryptPayload(payloadBytes: Uint8Array, password?: string): Promise<string> {
  const headerStr = bytesToString(payloadBytes.slice(0, HEADER.length + 6));
  if (!headerStr.startsWith(HEADER)) {
    throw new Error('No valid SwiftKit steganography payload detected in this image.');
  }

  if (headerStr.startsWith(HEADER + 'PLAIN:')) {
    const dataPart = payloadBytes.slice(HEADER.length + 6);
    return bytesToString(dataPart);
  }

  if (headerStr.startsWith(HEADER + 'ENC:')) {
    if (!password) {
      throw new Error('This hidden message is encrypted with AES-256. Password required to decrypt.');
    }
    const offset = HEADER.length + 4;
    const salt = payloadBytes.slice(offset, offset + 16);
    const iv = payloadBytes.slice(offset + 16, offset + 28);
    const cipherData = payloadBytes.slice(offset + 28);

    const key = await deriveKey(password, salt);
    try {
      const decrypted = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        cipherData as any
      );
      return bytesToString(new Uint8Array(decrypted));
    } catch {
      throw new Error('Incorrect decryption password. Message authentication failed.');
    }
  }

  throw new Error('Unrecognized payload format.');
}

// Embed bytes into Canvas ImageData using Least Significant Bit (LSB)
function encodeLSB(imageData: ImageData, payload: Uint8Array): void {
  const data = imageData.data;
  // Prefix 4 bytes for 32-bit payload length
  const lengthBytes = new Uint8Array(4);
  new DataView(lengthBytes.buffer).setUint32(0, payload.length, false);

  const fullBytes = new Uint8Array(4 + payload.length);
  fullBytes.set(lengthBytes, 0);
  fullBytes.set(payload, 4);

  const totalBits = fullBytes.length * 8;
  const maxBits = (data.length / 4) * 3; // Red, Green, Blue channels only (skip Alpha)

  if (totalBits > maxBits) {
    throw new Error(`Message payload exceeds image capacity. Maximum capacity is ${Math.floor(maxBits / 8)} bytes.`);
  }

  let bitIdx = 0;
  for (let i = 0; i < data.length; i++) {
    // Skip Alpha channel (every 4th byte: 3, 7, 11...)
    if ((i + 1) % 4 === 0) continue;

    if (bitIdx < totalBits) {
      const byteIndex = Math.floor(bitIdx / 8);
      const bitPosition = 7 - (bitIdx % 8);
      const bit = (fullBytes[byteIndex] >> bitPosition) & 1;

      // Clear LSB and write payload bit
      data[i] = (data[i] & ~1) | bit;
      bitIdx++;
    } else {
      break;
    }
  }
}

// Extract bytes from Canvas ImageData using LSB
function decodeLSB(imageData: ImageData): Uint8Array {
  const data = imageData.data;

  // First extract 32 bits (4 bytes) to determine payload length
  let lengthBits = 0;
  let bitCount = 0;
  let channelIdx = 0;

  while (bitCount < 32 && channelIdx < data.length) {
    if ((channelIdx + 1) % 4 === 0) {
      channelIdx++;
      continue;
    }
    const bit = data[channelIdx] & 1;
    lengthBits = (lengthBits << 1) | bit;
    bitCount++;
    channelIdx++;
  }

  const payloadLength = lengthBits;
  const maxPayload = (data.length / 4) * 3 / 8;
  if (payloadLength <= 0 || payloadLength > maxPayload) {
    throw new Error('No valid steganographic message found in this image.');
  }

  const payload = new Uint8Array(payloadLength);
  let currentByte = 0;
  let byteBitIdx = 0;
  let payloadByteIdx = 0;

  while (channelIdx < data.length && payloadByteIdx < payloadLength) {
    if ((channelIdx + 1) % 4 === 0) {
      channelIdx++;
      continue;
    }
    const bit = data[channelIdx] & 1;
    currentByte = (currentByte << 1) | bit;
    byteBitIdx++;

    if (byteBitIdx === 8) {
      payload[payloadByteIdx] = currentByte;
      payloadByteIdx++;
      currentByte = 0;
      byteBitIdx = 0;
    }
    channelIdx++;
  }

  return payload;
}

export const ImageSteganographyPage: React.FC<SteganographyPageProps> = ({ route }) => {
  const [activeTab, setActiveTab] = useState<'encode' | 'decode'>('encode');
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>('');
  const [imageCapacity, setImageCapacity] = useState<number>(0);
  const [secretMessage, setSecretMessage] = useState<string>('Meet me at 221B Baker Street at midnight. The passcode is ORION-77.');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [encodedBlobUrl, setEncodedBlobUrl] = useState<string | null>(null);
  const [decodedMessage, setDecodedMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageName(file.name);
    setEncodedBlobUrl(null);
    setDecodedMessage(null);
    setErrorMessage(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      setCoverImage(src);

      const img = new Image();
      img.onload = () => {
        // Calculate max bytes (3 bits per pixel / 8)
        const bytes = Math.floor((img.naturalWidth * img.naturalHeight * 3) / 8);
        setImageCapacity(bytes);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleEncode = async () => {
    if (!coverImage || !secretMessage.trim()) return;
    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const encryptedBytes = await encryptPayload(secretMessage, password.trim() || undefined);

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setIsProcessing(false);
          return;
        }

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        try {
          encodeLSB(imageData, encryptedBytes);
          ctx.putImageData(imageData, 0, 0);

          canvas.toBlob((blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              setEncodedBlobUrl(url);
            }
            setIsProcessing(false);
          }, 'image/png');
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Encoding failed.';
          setErrorMessage(msg);
          setIsProcessing(false);
        }
      };
      img.src = coverImage;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to encrypt payload.';
      setErrorMessage(msg);
      setIsProcessing(false);
    }
  };

  const handleDecode = async () => {
    if (!coverImage) return;
    setIsProcessing(true);
    setErrorMessage(null);
    setDecodedMessage(null);

    const img = new Image();
    img.onload = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsProcessing(false);
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      try {
        const rawPayload = decodeLSB(imageData);
        const decryptedText = await decryptPayload(rawPayload, password.trim() || undefined);
        setDecodedMessage(decryptedText);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Extraction failed.';
        setErrorMessage(msg);
      } finally {
        setIsProcessing(false);
      }
    };
    img.src = coverImage;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="Cybersecurity Lab"
      stickyHud={
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-amber-400" />
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-white capitalize">{activeTab}</span>
              <span className="text-xs text-amber-400 font-mono hidden sm:inline">LSB Stego Engine</span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <span className="text-xs font-mono text-slate-400 truncate max-w-xs hidden md:inline">
              {imageCapacity > 0 ? `Max Payload: ${(imageCapacity / 1024).toFixed(1)} KB` : 'Upload PNG Image'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {activeTab === 'encode' ? (
              <button
                onClick={handleEncode}
                disabled={!coverImage || !secretMessage.trim() || isProcessing}
                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{isProcessing ? 'Hiding Data...' : 'Conceal Message'}</span>
              </button>
            ) : (
              <button
                onClick={handleDecode}
                disabled={!coverImage || isProcessing}
                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>{isProcessing ? 'Extracting...' : 'Reveal Message'}</span>
              </button>
            )}
          </div>
        </div>
      }
      presetRow={
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Mode Select:
          </span>
          <button
            onClick={() => {
              setActiveTab('encode');
              setErrorMessage(null);
            }}
            className={`px-3 py-1 text-xs rounded-lg font-mono transition-all ${
              activeTab === 'encode'
                ? 'bg-amber-400 text-slate-950 font-bold'
                : 'bg-slate-900 border border-slate-800 text-slate-300'
            }`}
          >
            Hide Message (Encode)
          </button>
          <button
            onClick={() => {
              setActiveTab('decode');
              setErrorMessage(null);
            }}
            className={`px-3 py-1 text-xs rounded-lg font-mono transition-all ${
              activeTab === 'decode'
                ? 'bg-amber-400 text-slate-950 font-bold'
                : 'bg-slate-900 border border-slate-800 text-slate-300'
            }`}
          >
            Reveal Message (Decode)
          </button>
        </div>
      }
      inputsPanel={
        <div className="space-y-5">
          {/* File Upload Dropzone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-800 hover:border-amber-400/60 bg-slate-950/60 rounded-xl p-6 text-center cursor-pointer transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageUpload}
              className="hidden"
            />
            <Upload className="w-8 h-8 text-amber-400 mx-auto mb-2" />
            <span className="text-sm font-semibold text-white block">
              {imageName ? imageName : 'Click to Upload Cover Image (PNG Recommended)'}
            </span>
            <span className="text-xs text-slate-400 block mt-1">
              {imageCapacity > 0
                ? `Carrier capacity: ${(imageCapacity / 1024).toFixed(1)} KB of secret data`
                : 'Processed 100% locally in browser memory. Never uploaded.'}
            </span>
          </div>

          {activeTab === 'encode' ? (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5 font-mono">
                  Secret Message or Payload to Hide
                </label>
                <textarea
                  value={secretMessage}
                  onChange={(e) => setSecretMessage(e.target.value)}
                  rows={4}
                  placeholder="Enter secret text, passwords, or instructions to hide inside the image..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-xl p-3 text-white font-mono text-xs outline-none transition-colors resize-y leading-relaxed"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5 font-mono flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-400" /> AES-256 Passphrase (Optional but Recommended)
                  </span>
                  <span className="text-[10px] text-slate-500">PBKDF2 SHA-256</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password to encrypt payload (Leave blank for plaintext stego)"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg pl-3 pr-10 py-2 text-white font-mono text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5 font-mono flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-amber-400" /> Decryption Passphrase (If Password-Protected)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter the password used during encoding..."
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg pl-3 pr-10 py-2 text-white font-mono text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 flex items-center gap-2 text-xs font-mono text-rose-300">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      }
      resultPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              Steganography Output
            </h2>
            <span className="text-xs text-amber-400 font-mono font-bold">
              {activeTab === 'encode' ? 'Concealed PNG' : 'Extracted Text'}
            </span>
          </div>

          {activeTab === 'encode' ? (
            encodedBlobUrl ? (
              <div className="p-5 rounded-xl bg-gradient-to-br from-emerald-950/20 via-slate-900 to-slate-950 border border-emerald-500/30 text-center font-mono space-y-3">
                <Check className="w-8 h-8 text-emerald-400 mx-auto" />
                <span className="text-sm font-bold text-white block">
                  Secret Message Invisibly Embedded into PNG!
                </span>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  The image below looks completely identical to your original, but contains the encrypted payload embedded in the RGB least-significant bits.
                </p>
                <img
                  src={encodedBlobUrl}
                  alt="Steganographic preview"
                  className="max-h-48 mx-auto rounded-lg border border-slate-800 object-contain shadow-lg"
                />
                <a
                  href={encodedBlobUrl}
                  download={`stego-${imageName.replace(/\.[^/.]+$/, '') || 'secret'}.png`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors"
                >
                  <Download className="w-4 h-4" /> Download Concealed PNG
                </a>
              </div>
            ) : (
              <div className="p-8 rounded-xl bg-slate-950 border border-slate-800 text-center font-mono text-xs text-slate-500 space-y-2">
                <Lock className="w-8 h-8 mx-auto text-slate-700" />
                <span>Upload an image, type a secret message, and click &apos;Conceal Message&apos; to generate your steganographic carrier.</span>
              </div>
            )
          ) : decodedMessage ? (
            <div className="p-5 rounded-xl bg-gradient-to-br from-emerald-950/20 via-slate-900 to-slate-950 border border-emerald-500/30 font-mono space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase text-emerald-400 font-bold flex items-center gap-1.5">
                  <Unlock className="w-3.5 h-3.5" /> Hidden Message Successfully Extracted:
                </span>
                <button
                  onClick={() => copyToClipboard(decodedMessage)}
                  className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {isCopied ? 'Copied' : 'Copy Text'}
                </button>
              </div>
              <div className="p-3 bg-slate-950/90 rounded-lg border border-slate-800 text-slate-200 text-xs break-all whitespace-pre-wrap select-all leading-relaxed">
                {decodedMessage}
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-xl bg-slate-950 border border-slate-800 text-center font-mono text-xs text-slate-500 space-y-2">
              <Unlock className="w-8 h-8 mx-auto text-slate-700" />
              <span>Upload a steganographic PNG image and click &apos;Reveal Message&apos; to extract the concealed payload.</span>
            </div>
          )}

          <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Air-gapped cryptography. Bitwise LSB injection and AES-GCM run 100% in local memory.</span>
          </div>
        </div>
      }
    >
      <RecommendedToolsRail currentSlug="image-steganography" />
      <BentoSeoSection route={route} />
    </ToolPageTemplate>
  );
};

export default ImageSteganographyPage;
