import AIProviderAdapter from './AIProviderInterface.js';

const POSITIVE_WORDS = [
    'fast', 'quick', 'resolved', 'helpful', 'good', 'great', 'excellent',
    'clean', 'professional', 'thank', 'fixed', 'timely', 'responsive', 'courteous',
];
const NEGATIVE_WORDS = [
    'slow', 'delay', 'rude', 'broken', 'unresolved', 'bad', 'terrible',
    'corrupt', 'ignored', 'poor', 'late', 'unprofessional', 'failed', 'worst',
];

export class LocalHeuristicAdapter extends AIProviderAdapter {
    constructor() {
        super('heuristic-free');
    }

    async analyzeSentiment(text = '', context = {}) {
        const stars = Number(context.stars || 3);
        const positiveThreshold = Number(context.positiveThreshold ?? 0.2);
        const negativeThreshold = Number(context.negativeThreshold ?? -0.2);

        const normalized = String(text || '').toLowerCase();
        let lexicalDelta = 0;

        for (const word of POSITIVE_WORDS) {
            if (normalized.includes(word)) lexicalDelta += 0.15;
        }
        for (const word of NEGATIVE_WORDS) {
            if (normalized.includes(word)) lexicalDelta -= 0.18;
        }

        // Combine star rating baseline (-1 to +1) with lexical signal
        const starBaseline = (stars - 3) / 2; // 5 -> +1, 3 -> 0, 1 -> -1
        const rawScore = Math.max(-1, Math.min(1, starBaseline * 0.65 + lexicalDelta));
        const score = Number(rawScore.toFixed(3));

        let label = 'Neutral';
        if (score >= positiveThreshold) label = 'Positive';
        else if (score <= negativeThreshold) label = 'Negative';

        return {
            score,
            label,
            provider: this.providerName,
            summary: `Calibrated heuristic score ${score} (${label})`,
        };
    }
}

export default LocalHeuristicAdapter;
