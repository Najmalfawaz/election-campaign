import React from 'react';
import { Download, ArrowLeft, CheckCircle } from 'lucide-react';

interface FrameSelectorProps {
  frames: string[];
  selectedFrameIndex: number;
  onSelectFrame: (index: number) => void;
  isLoading: boolean;
  onDownload: () => void;
  onBack: () => void;
  previewUrl: string | null;
  mode: 'select' | 'preview';
  onConfirmFrame: (index: number) => void;
}

export const FrameSelector: React.FC<FrameSelectorProps> = ({
  frames,
  selectedFrameIndex,
  onSelectFrame,
  isLoading,
  onDownload,
  onBack,
  previewUrl,
  mode,
  onConfirmFrame,
}) => {
  return (
    <div className="frame-selector-container">

      {/* In 'select' mode, show frames as cards; in 'preview' mode, show the merged result */}
      {mode === 'select' ? (
        <>
          <h4 className="frames-title">Choose a Campaign Frame</h4>
          <div className="frames-grid">
            {frames.map((frame, index) => (
              <button
                key={index}
                className={`frame-card ${selectedFrameIndex === index ? 'selected' : ''}`}
                onClick={() => onSelectFrame(index)}
              >
                <img src={frame} alt={`Frame ${index + 1}`} />
                {selectedFrameIndex === index && (
                  <div className="frame-card-check">
                    <CheckCircle size={24} />
                  </div>
                )}
              </button>
            ))}
          </div>
          <button
            className="btn btn-primary"
            onClick={() => onConfirmFrame(selectedFrameIndex)}
          >
            Use this Frame →
          </button>
        </>
      ) : (
        <>
          <div className="preview-container">
            {isLoading ? (
              <div className="loading-spinner">Generating Preview…</div>
            ) : previewUrl ? (
              <img src={previewUrl} alt="Preview" className="preview-image" />
            ) : null}
          </div>

          <div className="action-buttons">
            <button className="btn btn-secondary" onClick={onBack}>
              <ArrowLeft size={18} /> Back
            </button>
            <button
              className="btn btn-primary"
              onClick={onDownload}
              disabled={!previewUrl || isLoading}
            >
              <Download size={18} /> Download
            </button>
          </div>
        </>
      )}
    </div>
  );
};
