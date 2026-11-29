import {
  constants,
  createHash,
  createPrivateKey,
  createPublicKey,
  generateKeyPairSync,
  privateDecrypt,
  publicEncrypt,
  sign,
  verify,
} from "node:crypto";

export interface RsaKeyPairPem {
  publicKeyPem: string;
  privateKeyPem: string;
  bits: number;
}

export function generateRsaKeyPair(bits = 2048): RsaKeyPairPem {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", {
    modulusLength: bits,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });
  return { publicKeyPem: publicKey, privateKeyPem: privateKey, bits };
}

export function rsaOaepWrap(publicKeyPem: string, plaintext: Uint8Array): Uint8Array {
  return publicEncrypt(
    {
      key: createPublicKey(publicKeyPem),
      padding: constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: "sha256",
    },
    plaintext,
  );
}

export function rsaOaepUnwrap(
  privateKeyPem: string,
  ciphertext: Uint8Array,
): Uint8Array {
  return privateDecrypt(
    {
      key: createPrivateKey(privateKeyPem),
      padding: constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: "sha256",
    },
    ciphertext,
  );
}

export function rsaPssSign(privateKeyPem: string, message: Uint8Array): Uint8Array {
  return sign("sha256", message, {
    key: createPrivateKey(privateKeyPem),
    padding: constants.RSA_PKCS1_PSS_PADDING,
    saltLength: constants.RSA_PSS_SALTLEN_DIGEST,
  });
}

export function rsaPssVerify(
  publicKeyPem: string,
  message: Uint8Array,
  signature: Uint8Array,
): boolean {
  return verify(
    "sha256",
    message,
    {
      key: createPublicKey(publicKeyPem),
      padding: constants.RSA_PKCS1_PSS_PADDING,
      saltLength: constants.RSA_PSS_SALTLEN_DIGEST,
    },
    signature,
  );
}

export function sha256Hex(data: Uint8Array | string): string {
  return createHash("sha256").update(data).digest("hex");
}

export function inspectRsaPublicKey(pem: string): {
  bits: number;
  type: string;
} | null {
  try {
    const key = createPublicKey(pem);
    if (key.asymmetricKeyType !== "rsa") return null;
    const bits = key.asymmetricKeyDetails?.modulusLength ?? 0;
    return { bits, type: "rsa" };
  } catch {
    return null;
  }
}
