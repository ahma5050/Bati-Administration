import AIProviderAdapter from './AIProviderInterface.js';
import LocalHeuristicAdapter from './LocalHeuristicAdapter.js';

/**
 * Gemini Free-Tier REST Adapter (no vendor SDK hardcoded).
 * Uses standard fetch against the Gemini REST endpoint when GEMINI_API_KEY
 * is configured, with automatic fallback to LocalHeuristicAdapter.
 */
export class GeminiFreeTierAdapter extends AIProviderAdapter {
    constructor(apiKey = process.env.GEMINI_API_KEY) {
        super('gemini-free-tier');
        this.apiKey = apiKey || '';
        this.fallback = new LocalHeuristicAdapter();
    }

    async analyzeSentiment(text = '', context = {}) {
        if (!this.apiKey || !String(text || '').trim()) {
            return this.fallback.analyzeSentiment(text, context);
        }

        const stars = Number(context.stars || 3);
        const positiveThreshold = Number(context.positiveThreshold ?? 0.2);
        const negativeThreshold = Number(context.negativeThreshold ?? -0.2);

        try {
            const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${encodeURIComponent(this.apiKey)}`;
            const prompt = `Analyze citizen feedback for municipal sector "${context.sectorName || 'Public Sector'}" (rated ${stars}/5 stars). Return ONLY JSON: {"score": number between -1 and 1, "summary": "short 8 word summary"}. Feedback: ${JSON.stringify(String(text).slice(0, 500))}`;

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.1, maxOutputTokens: 120 },
                }),
            });

            if (!res.ok) {
                return this.fallback.analyzeSentiment(text, context);
            }

            const data = await res.json();
            const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const jsonMatch = rawText.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                return this.fallback.analyzeSentiment(text, context);
            }

            const parsed = JSON.parse(jsonMatch[0]);
            const score = Number(Math.max(-1, Math.min(1, Number(parsed.score) || 0)).toFixed(3));
            let label = 'Neutral';
            if (score >= positiveThreshold) label = 'Positive';
            else if (score <= negativeThreshold) label = 'Negative';

            return {
                score,
                label,
                provider: this.providerName,
                summary: String(parsed.summary || `AI score ${score}`),
            };
        } catch {
            return this.fallback.analyzeSentiment(text, context);
        }
    }
}

export default GeminiFreeTierAdapter;
