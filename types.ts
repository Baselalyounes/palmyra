import { DateTime } from "luxon";

export enum PrivacyLevel {
  PUBLIC = 'public',
  CONNECTIONS = 'connections',
  PRIVATE = 'private',
}

export interface User {
  id: string; // UUID
  did: string; // Decentralized Identifier
  nickname: string;
  fingerprint: {
    vector: number[]; // 5D vector
    colors: string[]; // 5 hex colors
  };
  gems: {
    received: number;
    given: number;
  };
  leaves: string[]; // Array of leaf IDs
  createdAt: string; // ISO string
  bio?: string;
  pronouns?: string;
  location?: string;
  interests?: string[];
  privacySettings: {
    bio: PrivacyLevel;
    location: PrivacyLevel;
    fingerprint: PrivacyLevel;
  };
}

export enum FlowMode {
  LEARN = 'LEARN',
  INSPIRE = 'INSPIRE',
  BUILD = 'BUILD',
  REST = 'REST',
}

export interface ContentItem {
  id: string;
  cid: string;
  author: {
    did: string;
    nickname: string;
    fingerprintColors: string[];
  };
  content: string;
  gemCount: number;
  timestamp: string;
  flowMode: FlowMode;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'zenobia';
  timestamp: string;
}

export type TFunction = (key: string, replacements?: Record<string, string>) => string;