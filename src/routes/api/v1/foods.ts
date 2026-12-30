/**
 * GET /api/v1/foods?search=tuna — foods with calories and portions, from the public USDA list.
 *
 * Only for signed-in people, so nobody else uses up our searches. The list gets the words that
 * were typed and nothing about who typed them.
 */
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AppError } from "@/lib/api/app-error";
import { authenticateToken } from "@/lib/api/auth.server";
import { findFoods } from "@/lib/api/foods.server";
import { withApi } from "@/lib/api/handler.server";
import { MIN_SEARCH } from "@/lib/food-search";

const searchSchema = z.string().trim().min(MIN_SEARCH).max(80);

export const Route = createFileRoute("/api/v1/foods")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: withApi(async ({ request }) => {
        await authenticateToken(request);
        const search = searchSchema.safeParse(new URL(request.url).searchParams.get("search"));
        if (!search.success) throw AppError.badRequest("Type at least 3 letters");
        return { foods: await findFoods(search.data) };
      }),
    },
  },
});
