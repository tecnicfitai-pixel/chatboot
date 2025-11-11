import crypto from "crypto";

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "default-key-change-in-production";
const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

/**
 * Encripta una cadena de texto usando AES-256-GCM
 */
export function encryptApiKey(plaintext: string): string {
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32)), iv);
    
    let encrypted = cipher.update(plaintext, "utf8", "hex");
    encrypted += cipher.final("hex");
    
    const authTag = cipher.getAuthTag();
    
    // Combinar IV + authTag + encrypted
    const combined = iv.toString("hex") + authTag.toString("hex") + encrypted;
    return combined;
  } catch (error) {
    console.error("[Encryption] Error encrypting API key:", error);
    throw new Error("Failed to encrypt API key");
  }
}

/**
 * Desencripta una cadena de texto usando AES-256-GCM
 */
export function decryptApiKey(encrypted: string): string {
  try {
    const iv = Buffer.from(encrypted.slice(0, IV_LENGTH * 2), "hex");
    const authTag = Buffer.from(encrypted.slice(IV_LENGTH * 2, IV_LENGTH * 2 + AUTH_TAG_LENGTH * 2), "hex");
    const ciphertext = encrypted.slice(IV_LENGTH * 2 + AUTH_TAG_LENGTH * 2);
    
    const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32)), iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(ciphertext, "hex", "utf8");
    decrypted += decipher.final("utf8");
    
    return decrypted;
  } catch (error) {
    console.error("[Encryption] Error decrypting API key:", error);
    throw new Error("Failed to decrypt API key");
  }
}
