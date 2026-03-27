import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign In | AI Notes Organizer',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ink-50 dark:bg-ink-950 flex">
      {/* Left panel - decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-ink-900 dark:bg-ink-800 flex-col justify-between p-12 relative overflow-hidden">
        {/* Background texture */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, #e37520 0%, transparent 50%),
                             radial-gradient(circle at 80% 20%, #467b56 0%, transparent 40%),
                             radial-gradient(circle at 60% 80%, #e37520 0%, transparent 30%)`
          }}
        />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-accent-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-display font-semibold text-lg">N</span>
            </div>
            <span className="text-white font-display text-xl font-medium">AI Notes</span>
          </div>
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <h1 className="font-display text-4xl font-light text-white leading-tight">
              Think better,<br />
              <em className="text-accent-400">remember more.</em>
            </h1>
            <p className="mt-4 text-ink-300 text-lg leading-relaxed max-w-sm">
              AI-powered notes that automatically organize, tag, and summarize your thoughts.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { icon: '🏷️', text: 'Auto-generates tags from your content' },
              { icon: '📄', text: 'Creates bullet summaries instantly' },
              { icon: '🔍', text: 'Smart AI-powered search' },
            ].map((feature) => (
              <div key={feature.text} className="flex items-center gap-3">
                <span className="text-2xl">{feature.icon}</span>
                <span className="text-ink-300">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-ink-500 text-sm">
          Built with Next.js, Express & Groq AI
        </div>
      </div>

      {/* Right panel - auth form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-accent-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-display font-semibold">N</span>
            </div>
            <span className="font-display text-xl font-medium text-ink-900 dark:text-ink-100">
              AI Notes
            </span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
