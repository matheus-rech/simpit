import { useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface ReferenceImage {
  id: string;
  src: string;
  title: string;
  description: string;
  category: 'anatomy' | 'classification' | 'treatment';
  clinicalPoints: string[];
}

const REFERENCE_IMAGES: ReferenceImage[] = [
  {
    id: 'cs-anatomy',
    src: '/attached_assets/Gemini_Generated_Image_xdterbxdterbxdte_1767771499769.jpeg',
    title: 'Cavernous Sinus Surgical Guide',
    description: 'The "Central Station" of the skull base - endoscopic coronal view showing key anatomical relationships',
    category: 'anatomy',
    clinicalPoints: [
      'Internal Carotid Artery (ICA) runs through center of cavernous sinus',
      'CN VI (Abducens) is MOST VULNERABLE - runs medially near ICA',
      'Pituitary adenoma often invades medial CS wall',
      'Selective medial wall resection can improve GTR in Knosp ≤3A'
    ]
  },
  {
    id: 'multimodal-treatment',
    src: '/attached_assets/tratamento_multimodal_1767771514494.png',
    title: 'Multimodal Treatment Strategy',
    description: 'Modern approach to pituitary adenomas with cavernous sinus invasion',
    category: 'treatment',
    clinicalPoints: [
      '94.7% early remission rate with endoscopic endonasal resection',
      'MRI has low positive predictive value (9.1%) but 100% negative predictive value',
      'CS invasion is major factor for tumor recurrence',
      'Adjuvant radiosurgery reduces recurrence in residual/recurrent tumors',
      'Surgery improves vision in 39% of patients with pre-operative deficits'
    ]
  },
  {
    id: 'knosp-classification',
    src: '/attached_assets/unnamed_(3)_1767771545378.png',
    title: 'Knosp Classification & Surgical Outcomes',
    description: 'MRI-based grading system for cavernous sinus invasion with GTR rates',
    category: 'classification',
    clinicalPoints: [
      '72.2% recurrence rate with CS invasion vs 21.6% without',
      'Grades 0-2: Tumor medial to lateral ICA tangent - higher GTR rates',
      'Grade 3A/3B: Superior vs inferior extension past lateral tangent',
      'Grades 1-2: 53.8% GTR rate (medial invasion)',
      'Grades 3-4: Only 8.7% GTR rate (lateral invasion)',
      'Revised classification (3A/3B) improves surgical prediction'
    ]
  },
  {
    id: 'no-mans-land',
    src: '/attached_assets/unnamed_(2)_1767771560228.png',
    title: "The 'No Man's Land': Cavernous Sinus Management",
    description: 'Modern multimodal strategy for tumors in this critical region',
    category: 'treatment',
    clinicalPoints: [
      'Cavernous sinus = hexahedron-shaped venous space beside pituitary',
      'Contains ICA, CN III, IV, V1, V2, and VI',
      'Pre-operative MRI unreliable for confirming invasion',
      'Treatment goals: Decompress optic nerves, normalize pituitary function',
      '94.69% early disease remission with endoscopic approach',
      '4.81% complication rate (mostly transient CN dysfunction)'
    ]
  }
];

interface Props {
  onClose: () => void;
}

export function ReferenceLibrary({ onClose }: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'anatomy' | 'classification' | 'treatment'>('all');

  const filteredImages = selectedCategory === 'all' 
    ? REFERENCE_IMAGES 
    : REFERENCE_IMAGES.filter(img => img.category === selectedCategory);

  const currentImage = filteredImages[selectedIndex] || filteredImages[0];

  const goNext = () => {
    setSelectedIndex((prev) => (prev + 1) % filteredImages.length);
  };

  const goPrev = () => {
    setSelectedIndex((prev) => (prev - 1 + filteredImages.length) % filteredImages.length);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'anatomy': return 'bg-cyan-500';
      case 'classification': return 'bg-purple-500';
      case 'treatment': return 'bg-green-500';
      default: return 'bg-slate-500';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm">
      <div className="bg-slate-900 rounded-xl border border-slate-700 w-full max-w-5xl max-h-[95vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <div>
            <h2 className="text-xl font-bold text-white">Clinical Reference Library</h2>
            <p className="text-sm text-slate-400">Educational materials for cavernous sinus surgery</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-2"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-3 border-b border-slate-700 flex gap-2">
          {(['all', 'anatomy', 'classification', 'treatment'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setSelectedIndex(0);
              }}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 relative bg-black flex items-center justify-center">
            {currentImage && (
              <>
                <img
                  src={currentImage.src}
                  alt={currentImage.title}
                  className="max-w-full max-h-full object-contain"
                />
                
                {filteredImages.length > 1 && (
                  <>
                    <button
                      onClick={goPrev}
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full transition-colors"
                    >
                      <ChevronLeft size={24} />
                    </button>
                    <button
                      onClick={goNext}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full transition-colors"
                    >
                      <ChevronRight size={24} />
                    </button>
                  </>
                )}

                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {filteredImages.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedIndex(idx)}
                      className={`w-2 h-2 rounded-full transition-all ${
                        idx === selectedIndex ? 'bg-cyan-400 w-6' : 'bg-slate-500 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="w-80 border-l border-slate-700 p-4 overflow-y-auto">
            {currentImage && (
              <>
                <div className="flex items-center gap-2 mb-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium text-white ${getCategoryColor(currentImage.category)}`}>
                    {currentImage.category.toUpperCase()}
                  </span>
                </div>
                
                <h3 className="text-lg font-bold text-white mb-2">
                  {currentImage.title}
                </h3>
                
                <p className="text-slate-400 text-sm mb-4">
                  {currentImage.description}
                </p>

                <div className="space-y-2">
                  <h4 className="text-cyan-400 font-semibold text-sm border-b border-slate-700 pb-1">
                    Clinical Learning Points
                  </h4>
                  <ul className="space-y-2">
                    {currentImage.clinicalPoints.map((point, idx) => (
                      <li key={idx} className="flex gap-2 text-sm text-slate-300">
                        <span className="text-cyan-400 mt-1">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="p-3 border-t border-slate-700 bg-slate-800/50 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            {selectedIndex + 1} of {filteredImages.length} references
          </p>
          <p className="text-xs text-slate-500">
            Educational content for neurosurgery training
          </p>
        </div>
      </div>
    </div>
  );
}
