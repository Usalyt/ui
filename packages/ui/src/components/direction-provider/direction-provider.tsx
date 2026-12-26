"use client";

import {
  DirectionProvider as BaseDirectionProvider,
  useDirection,
  type DirectionProviderProps,
  type TextDirection,
} from "@base-ui/react/direction-provider";

export const DirectionProvider = BaseDirectionProvider;

export { useDirection };
export type { DirectionProviderProps, TextDirection };
