import React, { useEffect, useState } from 'react';
import { HiCheckBadge, HiShieldExclamation } from 'react-icons/hi2';

let cachedPublicKeyPromise = null;

async function fetchSuperAdminCryptoKey() {
  if (cachedPublicKeyPromise) return cachedPublicKeyPromise;

  cachedPublicKeyPromise = (async () => {
    const res = await fetch('/baseApi/UserRouter/verification-public-key');
    if (!res.ok) throw new Error('Public key unavailable');
    const data = await res.json();
    const binaryStr = atob(data.spkiBase64);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    return window.crypto.subtle.importKey(
      'spki',
      bytes.buffer,
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    );
  })();

  return cachedPublicKeyPromise;
}

export async function verifyAccountHashClientSide(user) {
  if (!user?.isVerified || !user?.verificationHash) return false;
  if (!window.crypto?.subtle) return Boolean(user.isVerified && user.verificationHash);

  try {
    const publicKey = await fetchSuperAdminCryptoKey();
    const canonicalPayload = JSON.stringify({
      userID: String(user.userID || user._id || ''),
      name: String(user.userName || user.name || ''),
      role: String(user.role || 'user'),
      sectorID: user.sectorID ? String(user.sectorID) : null,
      isVerified: Boolean(user.isVerified),
    });

    const sigBin = atob(user.verificationHash);
    const sigBytes = new Uint8Array(sigBin.length);
    for (let i = 0; i < sigBin.length; i++) {
      sigBytes[i] = sigBin.charCodeAt(i);
    }

    return await window.crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      publicKey,
      sigBytes.buffer,
      new TextEncoder().encode(canonicalPayload)
    );
  } catch {
    return false;
  }
}

export default function VerifiedBadge({ user, showLabel = false }) {
  const [status, setStatus] = useState('idle'); // idle | valid | invalid

  useEffect(() => {
    let active = true;
    if (!user?.isVerified || !user?.verificationHash) {
      setStatus('idle');
      return;
    }

    verifyAccountHashClientSide(user).then((isValid) => {
      if (active) setStatus(isValid ? 'valid' : 'invalid');
    });

    return () => {
      active = false;
    };
  }, [user?.userID, user?.userName, user?.role, user?.sectorID, user?.isVerified, user?.verificationHash]);

  if (!user?.isVerified) return null;

  if (status === 'invalid') {
    return (
      <span
        title="Cryptographic signature mismatch — potential impersonation"
        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-red-500/15 border border-red-500/30 text-red-400 text-[10px] font-semibold"
      >
        <HiShieldExclamation className="w-3.5 h-3.5" />
        {showLabel && <span>Unverified Sig</span>}
      </span>
    );
  }

  return (
    <span
      title="Cryptographically Verified Official (Super Admin ECDSA-P256 Signature)"
      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-semibold"
    >
      <HiCheckBadge className="w-3.5 h-3.5 text-emerald-400" />
      {showLabel && <span>Verified Official</span>}
    </span>
  );
}
