import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { generateCodeWithOpenAI } from "./services/openaiService";
import { generateCodeWithGemini } from "./services/geminiService";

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

  codeGenerator: router({
    generate: publicProcedure
      .input(
        z.object({
          prompt: z.string().min(10),
          platform: z.enum(["web", "android", "ios"]),
          engine: z.enum(["openai", "gemini", "ollama"]).default("openai"),
        })
      )
      .mutation(async ({ input }) => {
        try {
          if (input.engine === "openai") {
            return await generateCodeWithOpenAI({
              prompt: input.prompt,
              platform: input.platform,
            });
          } else if (input.engine === "gemini") {
            return await generateCodeWithGemini({
              prompt: input.prompt,
              platform: input.platform,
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
