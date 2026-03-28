import { useState, useCallback, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ImageCropper } from './components/ImageCropper';
import { FrameSelector } from './components/FrameSelector';
import { getCroppedImg, mergeImageAndFrame } from './utils/canvasUtils';
import type { Area } from './utils/canvasUtils';
import './index.css';

// Add your frame paths here — put PNG/SVG files in public/frames/
const AVAILABLE_FRAMES = [
  '/frames/1.png',
  // '/frames/frame_mankada.svg',
  // '/frames/frame1.svg',
  // '/frames/frame2.svg',
];

// New flow: FRAME → UPLOAD → CROP → PREVIEW+DOWNLOAD
type Step = 'FRAME' | 'UPLOAD' | 'CROP' | 'PREVIEW';

function App() {
  const [step, setStep] = useState<Step>('FRAME');
  const [selectedFrameIndex, setSelectedFrameIndex] = useState(0);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [croppedImageUrl, setCroppedImageUrl] = useState<string | null>(null);
  const [finalPreviewUrl, setFinalPreviewUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Step labels for the progress indicator
  const stepLabels: Record<Step, string> = {
    FRAME: 'Select Frame',
    UPLOAD: 'Upload Photo',
    CROP: 'Crop Photo',
    PREVIEW: 'Preview & Download',
  };
  const stepOrder: Step[] = ['FRAME', 'UPLOAD', 'CROP', 'PREVIEW'];
  const currentStepIndex = stepOrder.indexOf(step);

  // 1. Frame selected → go to upload
  const handleFrameSelected = (index: number) => {
    setSelectedFrameIndex(index);
    setStep('UPLOAD');
  };

  // 2. Image uploaded → go to crop
  const handleImageSelected = useCallback((url: string) => {
    setImageSrc(url);
    setStep('CROP');
  }, []);

  // 3. Crop confirmed → generate preview → go to preview
  const handleCropComplete = useCallback(async (croppedAreaPixels: Area) => {
    if (!imageSrc) return;
    try {
      const croppedBase64 = await getCroppedImg(imageSrc, croppedAreaPixels);
      if (croppedBase64) {
        setCroppedImageUrl(croppedBase64);
        setStep('PREVIEW');
      }
    } catch (e) {
      console.error(e);
      alert('Failed to crop image');
    }
  }, [imageSrc]);

  // Generate the merged preview whenever entering PREVIEW step or frame changes there
  const generateFinalPreview = useCallback(async (croppedUrl: string, frameIndex: number) => {
    setIsGenerating(true);
    try {
      const result = await mergeImageAndFrame(croppedUrl, AVAILABLE_FRAMES[frameIndex]);
      setFinalPreviewUrl(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  }, []);

  useEffect(() => {
    if (step === 'PREVIEW' && croppedImageUrl) {
      generateFinalPreview(croppedImageUrl, selectedFrameIndex);
    }
  }, [step, croppedImageUrl, selectedFrameIndex, generateFinalPreview]);

  // 4. Download as JPEG
  const handleDownload = () => {
    if (!finalPreviewUrl) return;
    const link = document.createElement('a');
    link.href = finalPreviewUrl;
    link.download = `campaign_profile_${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Back navigation
  const handleBackToFrames = () => {
    setStep('FRAME');
  };
  const handleBackToUpload = () => {
    setImageSrc(null);
    setStep('UPLOAD');
  };
  const handleBackToCrop = () => {
    setCroppedImageUrl(null);
    setFinalPreviewUrl(null);
    setStep('CROP');
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Campaign Frame Maker</h1>
        <p>Create your campaign profile picture in seconds!</p>
      </header>

      {/* Step Indicator */}
      <div className="step-indicator">
        {stepOrder.map((s, i) => (
          <div key={s} className={`step-dot-wrapper ${i <= currentStepIndex ? 'active' : ''}`}>
            <div className="step-dot">{i + 1}</div>
            <span className="step-dot-label">{stepLabels[s]}</span>
            {i < stepOrder.length - 1 && <div className="step-line" />}
          </div>
        ))}
      </div>

      <main className="app-main">
        {/* Step 1: Select Frame */}
        {step === 'FRAME' && (
          <FrameSelector
            frames={AVAILABLE_FRAMES}
            selectedFrameIndex={selectedFrameIndex}
            onSelectFrame={setSelectedFrameIndex}
            isLoading={false}
            onDownload={() => { }}
            onBack={() => { }}
            previewUrl={null}
            mode="select"
            onConfirmFrame={handleFrameSelected}
          />
        )}

        {/* Step 2: Upload */}
        {step === 'UPLOAD' && (
          <div className="upload-step">
            <button className="btn btn-ghost back-btn" onClick={handleBackToFrames}>← Back to frames</button>
            <ImageUploader onImageSelected={handleImageSelected} />
          </div>
        )}

        {/* Step 3: Crop */}
        {step === 'CROP' && imageSrc && (
          <ImageCropper
            imageSrc={imageSrc}
            onCropComplete={handleCropComplete}
            onCancel={handleBackToUpload}
            framePreview={AVAILABLE_FRAMES[selectedFrameIndex]}
          />
        )}

        {/* Step 4: Preview + Download */}
        {step === 'PREVIEW' && (
          <FrameSelector
            frames={AVAILABLE_FRAMES}
            selectedFrameIndex={selectedFrameIndex}
            onSelectFrame={setSelectedFrameIndex}
            isLoading={isGenerating}
            onDownload={handleDownload}
            onBack={handleBackToCrop}
            previewUrl={finalPreviewUrl}
            mode="preview"
            onConfirmFrame={() => { }}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>Create beautiful campaign profile pictures easily on any device.</p>
      </footer>
    </div>
  );
}

export default App;
