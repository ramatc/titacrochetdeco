import type { BouquetConfig } from "@/types/bouquet";
import { emptyConfig } from "./config";

const LIMIT = 50;

export type BouquetState = {
  past: BouquetConfig[];
  present: BouquetConfig;
  future: BouquetConfig[];
  /** One-line message about restored progress. */
  notice: string;
};

export type BouquetAction =
  /** `track: false` skips history, e.g. while typing the card. */
  | { type: "update"; update: (config: BouquetConfig) => BouquetConfig; track?: boolean }
  | { type: "replace"; config: BouquetConfig; notice?: string }
  | { type: "undo" }
  | { type: "redo" };

export const initialState = (): BouquetState => ({ past: [], present: emptyConfig(), future: [], notice: "" });

export function bouquetReducer(state: BouquetState, action: BouquetAction): BouquetState {
  const { past, present, future } = state;
  // Undo covers the bouquet; the card text always keeps its latest version.
  const withCardText = (config: BouquetConfig): BouquetConfig => ({
    ...config,
    card: { ...present.card, enabled: config.card.enabled },
  });

  switch (action.type) {
    case "update": {
      const next = action.update(present);
      // A step that changes nothing would make "undo" look broken.
      if (next === present || JSON.stringify(next) === JSON.stringify(present)) return state;
      if (action.track === false) return { ...state, present: next };
      return { past: [...past, present].slice(-LIMIT), present: next, future: [], notice: "" };
    }
    case "replace":
      return { past: [], present: action.config, future: [], notice: action.notice ?? "" };
    case "undo": {
      const previous = past.at(-1);
      if (!previous) return state;
      return { ...state, past: past.slice(0, -1), present: withCardText(previous), future: [present, ...future] };
    }
    case "redo": {
      const [next, ...rest] = future;
      if (!next) return state;
      return { ...state, past: [...past, present], present: withCardText(next), future: rest };
    }
  }
}
