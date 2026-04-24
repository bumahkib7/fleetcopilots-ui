// ============================================================================
// STOMP WebSocket Client - Company-Scoped Real-time Events
// ============================================================================

import { Client, IFrame, IMessage, StompSubscription } from "@stomp/stompjs";
import { getJWTFromCookie, getCompanyIdFromToken } from "../utils/jwt";
import type {
  WebSocketStatus,
  WebSocketEvent,
  WebSocketEventType,
  WebSocketEventHandler,
} from "@/types/websocket";

// ----------------------------------------------------------------------------
// Configuration
// ----------------------------------------------------------------------------

interface StompClientConfig {
  url?: string;
  reconnectDelay?: number;
  heartbeatIncoming?: number;
  heartbeatOutgoing?: number;
  debug?: boolean;
}

const DEFAULT_CONFIG: Required<StompClientConfig> = {
  url: process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080/ws",
  reconnectDelay: 5000,
  heartbeatIncoming: 10000,
  heartbeatOutgoing: 10000,
  debug: process.env.NODE_ENV === "development",
};

// ----------------------------------------------------------------------------
// STOMP Client Manager
// ----------------------------------------------------------------------------

export class FleetCopilotStompClient {
  private client: Client;
  private config: Required<StompClientConfig>;
  private subscriptions: Map<string, StompSubscription>;
  private eventHandlers: Map<string, Set<WebSocketEventHandler>>;
  private statusListeners: Set<(status: WebSocketStatus) => void>;
  private reconnectAttempts: number;
  private companyId: string | null;
  private isConnecting: boolean;

  constructor(config?: StompClientConfig) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.subscriptions = new Map();
    this.eventHandlers = new Map();
    this.statusListeners = new Set();
    this.reconnectAttempts = 0;
    this.companyId = null;
    this.isConnecting = false;

    // Initialize STOMP client
    this.client = new Client({
      brokerURL: this.config.url,
      connectHeaders: {},
      ...(this.config.debug && { debug: (str: string) => console.log("[STOMP]", str) }),
      reconnectDelay: this.config.reconnectDelay,
      heartbeatIncoming: this.config.heartbeatIncoming,
      heartbeatOutgoing: this.config.heartbeatOutgoing,
    });

    this.setupClientHandlers();
  }

  // --------------------------------------------------------------------------
  // Connection Management
  // --------------------------------------------------------------------------

  /**
   * Connect to WebSocket server with JWT authentication
   */
  public async connect(): Promise<void> {
    if (this.isConnecting || this.client.active) {
      console.warn("[WebSocket] Already connected or connecting");
      return;
    }

    this.isConnecting = true;
    this.notifyStatus("connecting");

    try {
      // Get JWT token from cookie
      const token = getJWTFromCookie();
      if (!token) {
        throw new Error("No authentication token found");
      }

      // Extract company ID from token
      this.companyId = getCompanyIdFromToken(token);
      if (!this.companyId) {
        throw new Error("Invalid token: missing company ID");
      }

      // Set auth headers
      this.client.connectHeaders = {
        Authorization: `Bearer ${token}`,
        "X-Company-Id": this.companyId,
      };

      // Activate connection
      this.client.activate();
    } catch (error) {
      this.isConnecting = false;
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      console.error("[WebSocket] Connection failed:", errorMessage);
      this.notifyStatus("error");
      throw error;
    }
  }

  /**
   * Disconnect from WebSocket server
   */
  public async disconnect(): Promise<void> {
    if (!this.client.active) {
      console.warn("[WebSocket] Already disconnected");
      return;
    }

    // Unsubscribe from all topics
    this.unsubscribeAll();

    // Deactivate client
    await this.client.deactivate();
    this.notifyStatus("disconnected");
  }

  /**
   * Check if client is connected
   */
  public isConnected(): boolean {
    return this.client.active;
  }

  /**
   * Get current company ID
   */
  public getCompanyId(): string | null {
    return this.companyId;
  }

  // --------------------------------------------------------------------------
  // Subscription Management
  // --------------------------------------------------------------------------

  /**
   * Subscribe to a topic
   */
  public subscribe(topic: string, handler: (message: IMessage) => void): string {
    if (!this.client.active) {
      throw new Error("Cannot subscribe: WebSocket not connected");
    }

    // Check if already subscribed
    if (this.subscriptions.has(topic)) {
      console.warn(`[WebSocket] Already subscribed to ${topic}`);
      return topic;
    }

    const subscription = this.client.subscribe(topic, (message) => {
      try {
        handler(message);
      } catch (error) {
        console.error(`[WebSocket] Error handling message from ${topic}:`, error);
      }
    });

    this.subscriptions.set(topic, subscription);

    if (this.config.debug) {
      console.log(`[WebSocket] Subscribed to ${topic}`);
    }

    return topic;
  }

  /**
   * Unsubscribe from a topic
   */
  public unsubscribe(topic: string): void {
    const subscription = this.subscriptions.get(topic);
    if (!subscription) {
      console.warn(`[WebSocket] Not subscribed to ${topic}`);
      return;
    }

    subscription.unsubscribe();
    this.subscriptions.delete(topic);

    if (this.config.debug) {
      console.log(`[WebSocket] Unsubscribed from ${topic}`);
    }
  }

  /**
   * Unsubscribe from all topics
   */
  public unsubscribeAll(): void {
    this.subscriptions.forEach((subscription, topic) => {
      subscription.unsubscribe();
      if (this.config.debug) {
        console.log(`[WebSocket] Unsubscribed from ${topic}`);
      }
    });
    this.subscriptions.clear();
  }

  // --------------------------------------------------------------------------
  // Event Handling
  // --------------------------------------------------------------------------

  /**
   * Register event handler for specific event type
   */
  public on<T = unknown>(eventType: WebSocketEventType, handler: WebSocketEventHandler<T>): void {
    if (!this.eventHandlers.has(eventType)) {
      this.eventHandlers.set(eventType, new Set());
    }

    this.eventHandlers.get(eventType)!.add(handler as WebSocketEventHandler);

    if (this.config.debug) {
      console.log(`[WebSocket] Registered handler for ${eventType}`);
    }
  }

  /**
   * Unregister event handler
   */
  public off<T = unknown>(eventType: WebSocketEventType, handler: WebSocketEventHandler<T>): void {
    const handlers = this.eventHandlers.get(eventType);
    if (handlers) {
      handlers.delete(handler as WebSocketEventHandler);
    }
  }

  /**
   * Emit event to all registered handlers
   */
  private emitEvent<T = unknown>(event: WebSocketEvent<T>): void {
    const handlers = this.eventHandlers.get(event.type);
    if (!handlers || handlers.size === 0) {
      return;
    }

    handlers.forEach((handler) => {
      try {
        handler(event);
      } catch (error) {
        console.error(`[WebSocket] Error in event handler for ${event.type}:`, error);
      }
    });
  }

  /**
   * Parse and emit WebSocket message (currently unused - will be used by subscription handlers)
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private handleMessage(message: IMessage): void {
    try {
      const event = JSON.parse(message.body) as WebSocketEvent;

      if (this.config.debug) {
        console.log(`[WebSocket] Received event:`, event.type, event.payload);
      }

      // Validate company ID matches (security check)
      if (event.companyId !== this.companyId) {
        console.error(
          `[WebSocket] Company ID mismatch: expected ${this.companyId}, got ${event.companyId}`
        );
        return;
      }

      this.emitEvent(event);
    } catch (error) {
      console.error("[WebSocket] Failed to parse message:", error);
    }
  }

  // --------------------------------------------------------------------------
  // Status Management
  // --------------------------------------------------------------------------

  /**
   * Register status change listener
   */
  public onStatusChange(listener: (status: WebSocketStatus) => void): void {
    this.statusListeners.add(listener);
  }

  /**
   * Unregister status change listener
   */
  public offStatusChange(listener: (status: WebSocketStatus) => void): void {
    this.statusListeners.delete(listener);
  }

  /**
   * Notify all status listeners
   */
  private notifyStatus(status: WebSocketStatus): void {
    this.statusListeners.forEach((listener) => {
      try {
        listener(status);
      } catch (error) {
        console.error("[WebSocket] Error in status listener:", error);
      }
    });
  }

  // --------------------------------------------------------------------------
  // Client Event Handlers
  // --------------------------------------------------------------------------

  private setupClientHandlers(): void {
    this.client.onConnect = (frame: IFrame) => {
      this.isConnecting = false;
      this.reconnectAttempts = 0;
      this.notifyStatus("connected");

      if (this.config.debug) {
        console.log("[WebSocket] Connected successfully", frame);
      }
    };

    this.client.onDisconnect = (frame: IFrame) => {
      this.notifyStatus("disconnected");

      if (this.config.debug) {
        console.log("[WebSocket] Disconnected", frame);
      }
    };

    this.client.onStompError = (frame: IFrame) => {
      console.error("[WebSocket] STOMP error:", frame.headers["message"], frame.body);
      this.notifyStatus("error");
    };

    this.client.onWebSocketError = (event: Event) => {
      console.error("[WebSocket] WebSocket error:", event);
      this.notifyStatus("error");
    };

    this.client.onWebSocketClose = (event: CloseEvent) => {
      this.isConnecting = false;
      this.reconnectAttempts++;

      if (this.config.debug) {
        console.log(
          `[WebSocket] Connection closed (attempt ${this.reconnectAttempts}):`,
          event.code,
          event.reason
        );
      }

      this.notifyStatus("disconnected");
    };
  }

  // --------------------------------------------------------------------------
  // Publishing (if needed for future client->server messages)
  // --------------------------------------------------------------------------

  /**
   * Publish message to server
   */
  public publish(destination: string, body: string, headers?: Record<string, string>): void {
    if (!this.client.active) {
      throw new Error("Cannot publish: WebSocket not connected");
    }

    this.client.publish({
      destination,
      body,
      ...(headers && { headers }),
    });

    if (this.config.debug) {
      console.log(`[WebSocket] Published to ${destination}:`, body);
    }
  }
}

// ----------------------------------------------------------------------------
// Singleton Instance
// ----------------------------------------------------------------------------

let clientInstance: FleetCopilotStompClient | null = null;

/**
 * Get singleton STOMP client instance
 */
export function getStompClient(config?: StompClientConfig): FleetCopilotStompClient {
  if (!clientInstance) {
    clientInstance = new FleetCopilotStompClient(config);
  }
  return clientInstance;
}

/**
 * Reset client instance (useful for testing)
 */
export function resetStompClient(): void {
  if (clientInstance) {
    void clientInstance.disconnect();
    clientInstance = null;
  }
}
