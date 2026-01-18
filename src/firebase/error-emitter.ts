import { FirestorePermissionError } from './errors';

// Define a type for the event map.
type EventMap = {
  'permission-error': (error: FirestorePermissionError) => void;
};

type EventKey = keyof EventMap;

/**
 * A typed event emitter for handling specific application events.
 * It ensures type safety for event listeners and payloads.
 */
class TypedEventEmitter {
  private listeners: { [K in EventKey]?: Array<EventMap[K]> } = {};

  /**
   * Subscribes a listener to a specific event.
   * @param event The name of the event to listen for.
   * @param callback The function to execute when the event is emitted.
   */
  on<K extends EventKey>(event: K, callback: EventMap[K]) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event]!.push(callback);
  }

  /**
   * Unsubscribes a listener from a specific event.
   * @param event The name of the event.
   * @param callback The listener function to remove.
   */
  off<K extends EventKey>(event: K, callback: EventMap[K]) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event]!.filter(
      (listener) => listener !== callback
    );
  }

  /**
   * Emits an event, calling all subscribed listeners with the payload.
   * @param event The name of the event to emit.
   * @param payload The data to pass to the listeners.
   */
  emit<K extends EventKey>(event: K, payload: Parameters<EventMap[K]>[0]) {
    if (!this.listeners[event]) return;
    // The type assertion here is safe because we've structured EventMap correctly.
    this.listeners[event]!.forEach((callback) => (callback as any)(payload));
  }
}

// Export a singleton instance of the event emitter.
export const errorEmitter = new TypedEventEmitter();
