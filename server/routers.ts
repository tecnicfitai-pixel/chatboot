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
