/** Sends a named event to PostHog (components/analytics.tsx). Never pass anything a visitor typed. */
export function track(event: string, properties?: Record<string, string | number | boolean>) {
  const { posthog } = window as { posthog?: { capture?: (event: string, properties?: object) => void } };
  posthog?.capture?.(event, properties);
}
