import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { generateCodeWithOpenAI } from "./services/openaiService";
import { generateCodeWithGemini } from "./services/geminiService";
import { getUserApiKeys, saveUserApiKeys } from "./services/userApiKeyService";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    register: publicProcedure
      .input(
        z.object({
          name: z.string().min(2),
          email: z.string().email(),
          password: z.string().min(8),
        })
      )
      .mutation(async ({ input }) => {
        // Placeholder para registro de usuario
        // En producción, esto debería:
        // 1. Validar que el email no exista
        // 2. Hashear la contraseña
        // 3. Guardar en base de datos
        // 4. Crear sesión
        return {
          success: true,
          user: {
            id: "user_" + Math.random().toString(36).substr(2, 9),
            name: input.name,
            email: input.email,
          },
        };
      }),
  }),

  apiKeys: router({
    get: publicProcedure.query(async ({ ctx }) => {
      if (!ctx.user?.id) {
        throw new Error("User not authenticated");
      }
      const keys = await getUserApiKeys(ctx.user.id);
      return keys || { openaiApiKey: null, geminiApiKey: null };
    }),
    save: publicProcedure
      .input(
        z.object({
          openaiApiKey: z.string().nullable().optional(),
          geminiApiKey: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user?.id) {
          throw new Error("User not authenticated");
        }
        return await saveUserApiKeys(
          ctx.user.id,
          input.openaiApiKey || undefined,
          input.geminiApiKey || undefined
        );
      }),
  }),

  codeGenerator: router({
    generate: protectedProcedure
      .input(
        z.object({
          prompt: z.string().min(10),
          platform: z.enum(["web", "android", "ios"]),
          engine: z.enum(["openai", "gemini", "ollama"]).default("openai"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        try {
          // Obtener las claves API del usuario
          const userApiKeys = await getUserApiKeys(ctx.user.id);

          if (input.engine === "openai") {
            if (!userApiKeys?.openaiApiKey && !process.env.OPENAI_API_KEY) {
              throw new Error("OpenAI API key not configured. Please configure it in your API settings.");
            }
            return await generateCodeWithOpenAI({
              prompt: input.prompt,
              platform: input.platform,
              apiKey: userApiKeys?.openaiApiKey || undefined,
            });
          } else if (input.engine === "gemini") {
            if (!userApiKeys?.geminiApiKey && !process.env.GEMINI_API_KEY) {
              throw new Error("Gemini API key not configured. Please configure it in your API settings.");
            }
            return await generateCodeWithGemini({
              prompt: input.prompt,
              platform: input.platform,
              apiKey: userApiKeys?.geminiApiKey || undefined,
            });
          } else if (input.engine === "ollama") {
            throw new Error("Ollama engine not yet implemented");
          } else {
            throw new Error("Unknown engine");
          }
        } catch (error) {
          console.error("[Code Generation] Error:", error);
          throw error;
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
