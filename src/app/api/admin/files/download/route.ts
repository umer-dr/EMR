import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, withAuth } from "@/lib/auth/api";
import { readPrivateUpload } from "@/lib/storage/private-files";

const schema = z.object({
  key: z.string().min(10).max(400),
});

export async function GET(req: Request) {
  const auth = await withAuth(["ADMIN", "STAFF"]);
  if (auth instanceof Response) return auth;

  const key = new URL(req.url).searchParams.get("key") || "";
  const parsed = schema.safeParse({ key });
  if (!parsed.success) return jsonError("Invalid file key");
  if (!parsed.data.key.startsWith("private:")) {
    return jsonError("Only private attachments can be downloaded here", 400);
  }

  try {
    const data = await readPrivateUpload(parsed.data.key);
    const filename = parsed.data.key.split("/").pop() || "attachment";
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return jsonError("File not found", 404);
  }
}
