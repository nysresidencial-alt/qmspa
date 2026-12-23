import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/adminAuth";

type ViewKey = "left" | "right" | "front" | "rear";

const VIEW_PARAM: Record<ViewKey, string> = {
  left: "side",
  right: "side-r",
  front: "front",
  rear: "rear",
};

const COLOR_MAP: Record<string, string> = {
  "#e5e7eb": "white",
  "#1f2937": "black",
  "#b91c1c": "red",
  "#1d4ed8": "blue",
  "#9ca3af": "silver",
  "#15803d": "green",
  "#f59e0b": "orange",
};

const cache = new Map<string, { urls: Record<ViewKey, string>; expiresAt: number }>();

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const apiKey = process.env.CARIMAGES_API_KEY;
  const apiSecret = process.env.CARIMAGES_API_SECRET;
  if (!apiKey || !apiSecret) {
    return NextResponse.json({ error: "Falta configurar CARIMAGES_API_KEY / CARIMAGES_API_SECRET" }, { status: 500 });
  }

  const { searchParams } = req.nextUrl;
  const make = searchParams.get("make")?.trim() ?? "";
  const model = searchParams.get("model")?.trim() ?? "";
  const year = searchParams.get("year")?.trim() ?? "";
  const rawColor = searchParams.get("color")?.trim() ?? "";
  const color = COLOR_MAP[rawColor.toLowerCase()] ?? "";

  if (!make || !model) {
    return NextResponse.json({ error: "Debes indicar marca y modelo" }, { status: 400 });
  }

  const cacheKey = `${make.toLowerCase()}|${model.toLowerCase()}|${year}|${color}`;
  const hit = cache.get(cacheKey);
  if (hit && hit.expiresAt > Date.now()) {
    return NextResponse.json(
      { views: hit.urls, source: "carimagesapi", cached: true },
      { headers: { "Cache-Control": "private, max-age=3600" } }
    );
  }

  try {
    const entries = await Promise.all(
      (Object.keys(VIEW_PARAM) as ViewKey[]).map(async (key) => {
        const params = new URLSearchParams({
          api_key: apiKey,
          api_secret: apiSecret,
          make,
          model,
          view: VIEW_PARAM[key],
          format: "webp",
          width: "800",
        });
        if (year) params.set("year", year);
        if (color) params.set("color", color);

        const res = await fetch(`https://carimagesapi.com/api/v1/signed-url?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          throw new Error(`CarImagesAPI ${res.status}`);
        }
        const data = (await res.json()) as { url?: string };
        if (!data.url) throw new Error("Respuesta sin URL");
        return [key, data.url] as const;
      })
    );

    const urls = Object.fromEntries(entries) as Record<ViewKey, string>;
    cache.set(cacheKey, { urls, expiresAt: Date.now() + 1000 * 60 * 60 * 12 });

    return NextResponse.json(
      { views: urls, source: "carimagesapi", cached: false },
      { headers: { "Cache-Control": "private, max-age=3600" } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al consultar CarImagesAPI";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
