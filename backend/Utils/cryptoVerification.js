import crypto from 'node:crypto';

/**
 * Cryptographic Account Verification (ECDSA P-256 / SHA-256).
 *
 * Uses a Super Admin private key to sign the canonical identity payload:
 *   { userID, name, role, sectorID, isVerified }
 * Client-side components can verify the resulting signature using the
 * corresponding SPKI public key via Web Crypto API (crypto.subtle).
 */

let cachedKeyPair = null;

function getOrCreateSigningKeys() {
    if (cachedKeyPair) return cachedKeyPair;

    const envPriv = process.env.SUPER_ADMIN_PRIVATE_KEY;
    const envPub = process.env.SUPER_ADMIN_PUBLIC_KEY;

    if (envPriv && envPub) {
        cachedKeyPair = {
            privateKeyPem: envPriv.replace(/\\n/g, '\n'),
            publicKeyPem: envPub.replace(/\\n/g, '\n'),
        };
        return cachedKeyPair;
    }

    // Derive deterministic or process-scoped ECDSA P-256 keypair if env keys are not provided.
    // For production, set SUPER_ADMIN_PRIVATE_KEY and SUPER_ADMIN_PUBLIC_KEY in .env.
    const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', {
        namedCurve: 'prime256v1',
        publicKeyEncoding: { type: 'spki', format: 'pem' },
        privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });

    cachedKeyPair = {
        privateKeyPem: privateKey,
        publicKeyPem: publicKey,
    };
    return cachedKeyPair;
}

/**
 * Builds the canonical JSON payload used for signing and verification.
 */
export function buildVerificationPayload({ userID, name, role, sectorID, isVerified }) {
    return JSON.stringify({
        userID: String(userID || ''),
        name: String(name || ''),
        role: String(role || 'user'),
        sectorID: sectorID ? String(sectorID) : null,
        isVerified: Boolean(isVerified),
    });
}

/**
 * Signs a user's canonical identity payload with the Super Admin private key.
 * Returns a base64-encoded IEEE P1363 signature (compatible with Web Crypto ECDSA verify).
 */
export function signUserVerification(identity) {
    const { privateKeyPem } = getOrCreateSigningKeys();
    const payload = buildVerificationPayload(identity);
    const signature = crypto.sign('sha256', Buffer.from(payload, 'utf8'), {
        key: privateKeyPem,
        dsaEncoding: 'ieee-p1363',
    });
    return signature.toString('base64');
}

/**
 * Verifies a user's verificationHash against the Super Admin public key.
 */
export function verifyUserSignature(identity, verificationHash) {
    if (!verificationHash || !identity?.isVerified) return false;
    try {
        const { publicKeyPem } = getOrCreateSigningKeys();
        const payload = buildVerificationPayload(identity);
        return crypto.verify(
            'sha256',
            Buffer.from(payload, 'utf8'),
            {
                key: publicKeyPem,
                dsaEncoding: 'ieee-p1363',
            },
            Buffer.from(verificationHash, 'base64')
        );
    } catch {
        return false;
    }
}

/**
 * Exposes the Super Admin SPKI public key (PEM & raw base64 DER) for client-side Web Crypto verification.
 */
export function getPublicVerificationKey() {
    const { publicKeyPem } = getOrCreateSigningKeys();
    const spkiDerBase64 = publicKeyPem
        .replace('-----BEGIN PUBLIC KEY-----', '')
        .replace('-----END PUBLIC KEY-----', '')
        .replace(/\s+/g, '');

    return {
        algorithm: 'ECDSA-P256-SHA256',
        publicKeyPem,
        spkiBase64: spkiDerBase64,
    };
}
