/**
 * Lightweight event definitions for Palmera event bus.
 * Services use Redis pub/sub to publish/subscribe these events.
 */

export type EventName = 'user.created' | 'content.created' | 'fingerprint.generated';

export interface EventPayload {
  name: EventName;
  timestamp: string;
  data: any;
}
