
import { ContentItem, FlowMode } from './types';

export const mockContent: ContentItem[] = [
  {
    id: '1',
    cid: 'bafybeig...',
    author: {
      did: 'did:aurora:123',
      nickname: 'QuantumThinker',
      fingerprintColors: ['#4A6CF7', '#34D399', '#FBBF24', '#F472B6', '#60A5FA'],
    },
    content: "Exploring the implications of quantum entanglement on information theory. What if causality isn't as linear as we perceive?",
    gemCount: 42,
    timestamp: '2025-11-09T10:00:00Z',
    flowMode: FlowMode.LEARN,
  },
  {
    id: '2',
    cid: 'bafybeih...',
    author: {
      did: 'did:aurora:456',
      nickname: 'BioHarmonist',
      fingerprintColors: ['#8A3FFC', '#A78BFA', '#34D399', '#6EE7B7', '#FBBF24'],
    },
    content: "Just finished a prototype for a self-sustaining vertical garden controlled by neural network. The goal is to bring fresh food to urban deserts. #solarpunk",
    gemCount: 128,
    timestamp: '2025-11-09T11:30:00Z',
    flowMode: FlowMode.BUILD,
  },
  {
    id: '3',
    cid: 'bafybeij...',
    author: {
      did: 'did:aurora:789',
      nickname: 'SereneDreamer',
      fingerprintColors: ['#60A5FA', '#93C5FD', '#FBBF24', '#FDE68A', '#A78BFA'],
    },
    content: "Found a moment of perfect silence by the lake today. The water reflected the sky like a flawless mirror. A reminder that stillness is a form of deep connection.",
    gemCount: 77,
    timestamp: '2025-11-09T12:45:00Z',
    flowMode: FlowMode.REST,
  },
  {
    id: '4',
    cid: 'bafybeik...',
    author: {
      did: 'did:aurora:101',
      nickname: 'CodePoet',
      fingerprintColors: ['#F472B6', '#F9A8D4', '#8A3FFC', '#C4B5FD', '#4A6CF7'],
    },
    content: "Generative art piece created with Rust and WebAssembly. Each pixel's color is determined by a prime number sequence. The patterns are unexpectedly organic.",
    gemCount: 256,
    timestamp: '2025-11-09T14:00:00Z',
    flowMode: FlowMode.INSPIRE,
  },
    {
    id: '5',
    cid: 'bafybeil...',
    author: {
      did: 'did:aurora:101',
      nickname: 'CodePoet',
      fingerprintColors: ['#F472B6', '#F9A8D4', '#8A3FFC', '#C4B5FD', '#4A6CF7'],
    },
    content: "I find that inspiration is not something you find, but something you build. A small habit, a consistent effort, a quiet corner. It's a structure for creativity to inhabit.",
    gemCount: 98,
    timestamp: '2025-11-08T18:20:00Z',
    flowMode: FlowMode.INSPIRE,
  },
  {
    id: '6',
    cid: 'bafybeim...',
    author: {
      did: 'did:aurora:789',
      nickname: 'SereneDreamer',
      fingerprintColors: ['#60A5FA', '#93C5FD', '#FBBF24', '#FDE68A', '#A78BFA'],
    },
    content: "Reminder: 'doing nothing' is not a waste of time. It's cellular repair. It's mental recalibration. It's allowing the dust of the day to settle. Give yourself permission to just be.",
    gemCount: 153,
    timestamp: '2025-11-08T22:10:00Z',
    flowMode: FlowMode.REST,
  },
];
