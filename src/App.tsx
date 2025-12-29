import { createSignal, onMount, onCleanup, For } from 'solid-js';

interface KeyState {
  code: string;
  isDown: boolean;
  dropCount: number;
  lastEvent: string;
  history: { type: string; timestamp: number }[];
}

function App() {
  const [activeKeys, setActiveKeys] = createSignal<Record<string, KeyState>>(
    {}
  );

  const handleKeyDown = (e: KeyboardEvent) => {
    // Prevent default for keys like 'W' to stop scrolling/typing
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    // Solid auto-repeats keydown while held. We want to ignore those for "drop" detection.
    if (e.repeat) return;

    setActiveKeys((prev) => {
      const current = prev[e.code] || {
        code: e.code,
        isDown: false,
        dropCount: 0,
        lastEvent: '',
        history: [],
      };

      return {
        ...prev,
        [e.code]: {
          ...current,
          isDown: true,
          lastEvent: 'KEYDOWN',
          history: [
            ...current.history,
            { type: 'DOWN', timestamp: Date.now() },
          ].slice(-10),
        },
      };
    });
  };

  const handleKeyUp = (e: KeyboardEvent) => {
    setActiveKeys((prev) => {
      const current = prev[e.code];
      if (!current) return prev;

      return {
        ...prev,
        [e.code]: {
          ...current,
          isDown: false,
          lastEvent: 'KEYUP',
          // If a keyup happens while you intended to hold, it's a "drop"
          dropCount: current.dropCount + 1,
          history: [
            ...current.history,
            { type: 'UP', timestamp: Date.now() },
          ].slice(-10),
        },
      };
    });
  };

  onMount(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
  });

  onCleanup(() => {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
  });

  return (
    <div class="min-h-screen bg-slate-900 text-white p-8 font-sans">
      <header class="mb-8">
        <h1 class="text-3xl font-bold text-sky-400">
          Wireless Key Stability Test
        </h1>
        <p class="text-slate-400">
          Hold down your <strong>W key</strong>. If the box flickers red or the
          "Release Count" increases unexpectedly, your signal is dropping.
        </p>
      </header>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <For each={Object.values(activeKeys())}>
          {(key) => (
            <div
              class={`p-6 rounded-xl border-2 transition-all duration-75 ${
                key.isDown
                  ? 'bg-sky-600 border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.5)]'
                  : 'bg-slate-800 border-slate-700'
              }`}
            >
              <div class="flex justify-between items-center mb-4">
                <span class="text-4xl font-black uppercase">
                  {key.code.replace('Key', '')}
                </span>
                <span
                  class={`px-3 py-1 rounded text-xs font-bold ${
                    key.isDown
                      ? 'bg-green-400 text-green-900'
                      : 'bg-slate-700 text-slate-400'
                  }`}
                >
                  {key.isDown ? 'HELD' : 'RELEASED'}
                </span>
              </div>

              <div class="space-y-2 text-sm">
                <div class="flex justify-between">
                  <span class="text-slate-400">Release Count:</span>
                  <span
                    class={
                      key.dropCount > 0
                        ? 'text-orange-400 font-bold'
                        : 'text-slate-300'
                    }
                  >
                    {key.dropCount}
                  </span>
                </div>
                <div class="pt-4">
                  <span class="text-xs text-slate-500 uppercase tracking-widest">
                    Recent Events
                  </span>
                  <div class="mt-2 flex gap-1">
                    <For each={key.history}>
                      {(event) => (
                        <div
                          class={`h-2 flex-1 rounded ${
                            event.type === 'DOWN' ? 'bg-sky-400' : 'bg-rose-500'
                          }`}
                          title={`${event.type} at ${new Date(
                            event.timestamp
                          ).toLocaleTimeString()}`}
                        />
                      )}
                    </For>
                  </div>
                </div>
              </div>
            </div>
          )}
        </For>
      </div>

      {Object.keys(activeKeys()).length === 0 && (
        <div class="mt-20 text-center text-slate-500 italic">
          Press any key to start monitoring...
        </div>
      )}
    </div>
  );
}

export default App;
