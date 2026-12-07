import Analyzer from '@/components/Analyzer'

export default function StoryFramePage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-putty/40 pb-4">
        <h1 className="text-3xl font-serif font-medium text-charcoal">StoryFrame</h1>
        <p className="text-sm text-charcoal/70 mt-1">
          Transform your pictures into creative, imaginative stories rooted in real visual elements.
        </p>
      </div>
      <Analyzer initialTab="storyframe" />
    </div>
  )
}
