import { getDb } from "../db";
import { userApiKeys, type InsertUserApiKey } from "../../drizzle/schema";
import { encryptApiKey, decryptApiKey } from "./encryptionService";
import { eq } from "drizzle-orm";

/**
 * Obtiene las claves API de un usuario
 */
export async function getUserApiKeys(userId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db
    .select()
    .from(userApiKeys)
    .where(eq(userApiKeys.userId, userId))
    .limit(1);

  if (result.length === 0) {
    return null;
  }

  const keys = result[0];
  
  // Desencriptar las claves
  return {
    id: keys.id,
    userId: keys.userId,
    openaiApiKey: keys.openaiApiKey ? decryptApiKey(keys.openaiApiKey) : null,
    geminiApiKey: keys.geminiApiKey ? decryptApiKey(keys.geminiApiKey) : null,
    createdAt: keys.createdAt,
    updatedAt: keys.updatedAt,
  };
}

/**
 * Guarda o actualiza las claves API de un usuario
 */
export async function saveUserApiKeys(
  userId: number,
  openaiApiKey?: string | null,
  geminiApiKey?: string | null
) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Verificar si el usuario ya tiene claves guardadas
  const existing = await db
    .select()
    .from(userApiKeys)
    .where(eq(userApiKeys.userId, userId))
    .limit(1);

  const encryptedData: any = {
    userId,
  };

  if (openaiApiKey !== undefined) {
    encryptedData.openaiApiKey = openaiApiKey ? encryptApiKey(openaiApiKey) : null;
  }

  if (geminiApiKey !== undefined) {
    encryptedData.geminiApiKey = geminiApiKey ? encryptApiKey(geminiApiKey) : null;
  }

  if (existing.length === 0) {
    // Insertar nuevas claves
    await db.insert(userApiKeys).values(encryptedData as InsertUserApiKey);
  } else {
    // Actualizar claves existentes
    await db
      .update(userApiKeys)
      .set(encryptedData)
      .where(eq(userApiKeys.userId, userId));
  }

  // Retornar las claves desencriptadas
  return getUserApiKeys(userId);
}

/**
 * Elimina las claves API de un usuario
 */
export async function deleteUserApiKeys(userId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db
    .delete(userApiKeys)
    .where(eq(userApiKeys.userId, userId));

  return { success: true };
}
