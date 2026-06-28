import { Section } from './Section';
import { usePlaygroundStore } from '../state/playgroundStore';
import { playgroundCopy } from '../content/copy';

export function Playground() {
  const { input, reply, source, loading, error, setInput, send } = usePlaygroundStore();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void send();
  };

  return (
    <Section id="playground" className="mx-auto max-w-3xl px-6 py-24">
      <p className="font-display text-3xl text-canopy-mid">…and the canopy opens</p>
      <h2 className="mt-2 font-serif text-4xl font-semibold text-ink sm:text-5xl">
        {playgroundCopy.title}
      </h2>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/80">{playgroundCopy.intro}</p>

      <form
        onSubmit={onSubmit}
        className="mt-8 rounded-2xl border border-canopy-light/40 bg-white/60 p-5 shadow-sm backdrop-blur-sm"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={playgroundCopy.placeholder}
          rows={3}
          maxLength={2000}
          className="w-full resize-y rounded-xl border border-canopy-light/50 bg-parchment/60 p-3 font-mono text-sm text-ink outline-none transition-colors focus:border-canopy-mid"
        />
        <div className="mt-3 flex items-center justify-between">
          <span className="font-mono text-xs text-bark-light">{input.length}/2000</span>
          <button
            type="submit"
            disabled={loading || input.trim().length === 0}
            className="rounded-full bg-canopy-deep px-5 py-2 text-sm font-medium text-parchment transition-all hover:bg-canopy-mid disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Growing…' : playgroundCopy.button}
          </button>
        </div>
      </form>

      {error && (
        <p className="mt-4 rounded-xl border border-bloom/50 bg-bloom/10 px-4 py-3 text-sm text-bark">
          {error}
        </p>
      )}

      {reply && !error && (
        <div className="mt-4 rounded-2xl border border-canopy-light/40 bg-canopy-pale/30 p-5">
          <p className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-ink">{reply}</p>
          {source && (
            <p className="mt-3 font-mono text-[11px] uppercase tracking-wider text-bark-light">
              {source}
            </p>
          )}
        </div>
      )}
    </Section>
  );
}
