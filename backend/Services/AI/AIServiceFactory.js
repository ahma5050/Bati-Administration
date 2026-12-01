import GeminiFreeTierAdapter from './GeminiFreeTierAdapter.js';
import LocalHeuristicAdapter from './LocalHeuristicAdapter.js';

const ADAPTER_REGISTRY = {
    'gemini-free-tier': () => new GeminiFreeTierAdapter(),
    gemini: () => new GeminiFreeTierAdapter(),
    'heuristic-free': () => new LocalHeuristicAdapter(),
    heuristic: () => new LocalHeuristicAdapter(),
};

/**
 * Interchangeable AI Service Factory.
 * Switching providers requires only changing config/env without touching core business logic.
 */
export function getAIProviderAdapter(providerKey = process.env.AI_PROVIDER || 'gemini-free-tier') {
    const normalized = String(providerKey || 'heuristic-free').trim().toLowerCase();
    const factory = ADAPTER_REGISTRY[normalized] || ADAPTER_REGISTRY['heuristic-free'];
    return factory();
}

export function getAvailableAIProviders() {
    return ['gemini-free-tier', 'heuristic-free'];
}
