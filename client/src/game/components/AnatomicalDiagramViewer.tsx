import { useState } from 'react';

type DiagramType = 'cavernous_sinus' | 'knosp_grading' | 'cranial_nerves' | 'pituitary_anatomy';

interface DiagramInfo {
  title: string;
  description: string;
}

const DIAGRAM_TYPES: Record<DiagramType, DiagramInfo> = {
  cavernous_sinus: {
    title: 'Cavernous Sinus Anatomy',
    description: 'Endoscopic view showing ICA, cranial nerves, and medial wall'
  },
  knosp_grading: {
    title: 'Knosp Classification',
    description: 'Tumor invasion grades with GTR rates'
  },
  cranial_nerves: {
    title: 'Cranial Nerves in CS',
    description: 'CN III, IV, VI positions and vulnerability'
  },
  pituitary_anatomy: {
    title: 'Pituitary Anatomy',
    description: 'Sagittal cross-section for transsphenoidal approach'
  }
};

interface Props {
  onClose: () => void;
}

export function AnatomicalDiagramViewer({ onClose }: Props) {
  const [selectedType, setSelectedType] = useState<DiagramType>('cavernous_sinus');
  const [imageData, setImageData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [description, setDescription] = useState<string | null>(null);

  const generateDiagram = async () => {
    setLoading(true);
    setError(null);
    setImageData(null);
    setDescription(null);

    try {
      const response = await fetch('/api/generate-diagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: selectedType })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate diagram');
      }

      if (data.imageBase64) {
        setImageData(`data:${data.mimeType || 'image/png'};base64,${data.imageBase64}`);
        setDescription(data.description);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 rounded-xl border border-slate-700 w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <h2 className="text-xl font-bold text-white">Anatomical Reference Diagrams</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-4 border-b border-slate-700">
          <div className="flex flex-wrap gap-2 mb-4">
            {(Object.keys(DIAGRAM_TYPES) as DiagramType[]).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedType === type
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {DIAGRAM_TYPES[type].title}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1">
              <p className="text-slate-400 text-sm">
                {DIAGRAM_TYPES[selectedType].description}
              </p>
            </div>
            <button
              onClick={generateDiagram}
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg font-medium hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating...
                </span>
              ) : (
                'Generate with AI'
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4">
          {error && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-4">
              <p className="text-red-300">{error}</p>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-4" />
              <p className="text-slate-400">Generating anatomical diagram with Gemini AI...</p>
              <p className="text-slate-500 text-sm mt-2">This may take 10-30 seconds</p>
            </div>
          )}

          {imageData && !loading && (
            <div className="space-y-4">
              <div className="bg-white rounded-lg p-2 flex items-center justify-center">
                <img
                  src={imageData}
                  alt={DIAGRAM_TYPES[selectedType].title}
                  className="max-w-full max-h-[500px] object-contain"
                />
              </div>
              
              {description && (
                <div className="bg-slate-800 rounded-lg p-4">
                  <h3 className="text-cyan-400 font-semibold mb-2">AI Description</h3>
                  <p className="text-slate-300 text-sm">{description}</p>
                </div>
              )}

              <div className="flex justify-end">
                <a
                  href={imageData}
                  download={`${selectedType}_diagram.png`}
                  className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors text-sm"
                >
                  Download Image
                </a>
              </div>
            </div>
          )}

          {!imageData && !loading && !error && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="text-6xl mb-4">🧠</div>
              <h3 className="text-white text-lg font-semibold mb-2">
                Generate Anatomical Reference
              </h3>
              <p className="text-slate-400 max-w-md">
                Select a diagram type and click "Generate with AI" to create a detailed anatomical reference using Gemini 3 Pro Image.
              </p>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-700 bg-slate-800/50">
          <p className="text-xs text-slate-500 text-center">
            Powered by Gemini 3 Pro Image • AI-generated diagrams for educational purposes
          </p>
        </div>
      </div>
    </div>
  );
}
