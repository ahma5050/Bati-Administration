/**
 * Abstract AI Provider Interface (Adapter Pattern).
 * Direct hardcoding of any specific AI provider SDK is prohibited;
 * all AI interactions route through this interchangeable contract.
 */
export class AIProviderAdapter {
    constructor(name = 'abstract') {
        if (new.target === AIProviderAdapter) {
            throw new Error('AIProviderAdapter is abstract and cannot be instantiated directly.');
        }
        this.providerName = name;
    }

    /**
     * Analyze citizen feedback sentiment.
     * @param {string} text
     * @param {Object} context - { stars, sectorName, positiveThreshold, negativeThreshold }
     * @returns {Promise<{ score: number, label: 'Positive'|'Neutral'|'Negative', provider: string, summary: string }>}
     */
    async analyzeSentiment(_text, _context = {}) {
        throw new Error('analyzeSentiment() must be implemented by concrete adapter.');
    }
}

export default AIProviderAdapter;
