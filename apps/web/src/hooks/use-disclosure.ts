import { useCallback, useState } from 'react';

export interface UseDisclosureReturn {
  /** Whether the disclosure is opened */
  opened: boolean;
  /** Open the disclosure */
  open: () => void;
  /** Close the disclosure */
  close: () => void;
  /** Toggle the disclosure */
  toggle: () => void;
}

/**
 * Hook to manage open/close state of modals, drawers, etc.
 *
 * @param initialState - Initial state (default: false)
 * @returns Tuple of [opened, { open, close, toggle }]
 *
 * @example
 * ```tsx
 * const [opened, { open, close }] = useDisclosure(false);
 * ```
 */
export function useDisclosure(
  initialState = false
): [boolean, Omit<UseDisclosureReturn, 'opened'>] {
  const [opened, setOpened] = useState(initialState);

  const open = useCallback(() => {
    setOpened(true);
  }, []);

  const close = useCallback(() => {
    setOpened(false);
  }, []);

  const toggle = useCallback(() => {
    setOpened((prev) => !prev);
  }, []);

  return [opened, { open, close, toggle }];
}
