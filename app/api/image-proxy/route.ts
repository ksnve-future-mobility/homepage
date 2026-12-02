import { NextRequest } from "next/server";

const ALLOWED_HOSTS = ["drive.google.com", "lh3.googleusercontent.com"];

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/heic": "heic",
};

// 다운로드 파일 이름. 파일명에 쓸 수 없는 문자는 빼고, 실제 형식에 맞는 확장자를 붙인다.
function toDownloadFilename(name: string, contentType: string) {
  const base = name.replace(/[\\/:*?"<>|\r\n]+/g, " ").replace(/\s+/g, " ").trim() || "image";
  const extension = EXTENSIONS[contentType.split(";")[0].trim()] || "jpg";
  return `${base}.${extension}`;
}

export async function GET(request: NextRequest) {
  const target = request.nextUrl.searchParams.get("url");
  const downloadName = request.nextUrl.searchParams.get("download");

  if (!target) {
    return new Response("Missing url", { status: 400 });
  }

  let targetUrl: URL;
  try {
    targetUrl = new URL(target);
  } catch {
    return new Response("Invalid url", { status: 400 });
  }

  if (!ALLOWED_HOSTS.includes(targetUrl.hostname)) {
    return new Response("Host not allowed", { status: 400 });
  }

  // 원본 다운로드는 수 MB라 Next 데이터 캐시(항목당 2MB 제한)에 넣지 않는다.
  // CDN 캐시(Cache-Control)는 그대로 적용된다.
  const upstreamResponse = await fetch(
    targetUrl.toString(),
    downloadName ? { redirect: "follow", cache: "no-store" } : { redirect: "follow", next: { revalidate: 3600 } },
  );

  if (!upstreamResponse.ok || !upstreamResponse.body) {
    return new Response("Failed to fetch image", { status: 502 });
  }

  const contentType = upstreamResponse.headers.get("content-type") || "image/jpeg";
  const headers: Record<string, string> = {
    "Content-Type": contentType,
    "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
  };

  if (downloadName) {
    const filename = toDownloadFilename(downloadName, contentType);
    headers["Content-Disposition"] = `attachment; filename="image.${filename.split(".").pop()}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
  }

  return new Response(upstreamResponse.body, { headers });
}
