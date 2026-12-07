import Analyzer from '@/components/Analyzer'

export default function CaptionStudioPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-putty/40 pb-4">
        <h1 className="text-3xl font-serif font-medium text-charcoal">Caption Studio</h1>
        <p className="text-sm text-charcoal/70 mt-1">
          Generate alt text, social captions, short descriptions, and detailed visual breakdowns across 5 distinct tones.
        </p>
      </div>
      <Analyzer initialTab="studio" />
    </div>
  )
}
