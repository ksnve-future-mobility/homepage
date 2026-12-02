import { getNotice, getNotices } from "@/lib/notices";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import Link from "next/link";
import SubHeader from "@/components/SubHeader";
import ZoomableImage from "@/components/ZoomableImage";
import { toDriveViewUrl, toImageDownloadSrc, toProxiedImageSrc } from "@/lib/imageProxy";

type NoticeDetailPageProps = {
  params: Promise<{ id: string }>;
};

// 공지 본문에서 쓸 수 있는 표기:
//   [링크 문구](https://주소)  → 문구에 링크를 건다
//   **굵게**                    → 굵은 글씨
//   https://주소               → 주소 자체를 링크로 (기존 방식)
const inlinePattern = /\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)|\*\*([^*\n]+)\*\*|(https?:\/\/[^\s]+)/g;

function linkifyParagraph(text: string, keyPrefix: string) {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(inlinePattern)) {
    const [whole, linkText, linkHref, boldText, bareUrl] = match;
    const index = match.index ?? 0;
    const key = `${keyPrefix}-${index}`;

    if (index > lastIndex) {
      nodes.push(text.slice(lastIndex, index));
    }

    if (linkText && linkHref) {
      nodes.push(
        <a key={key} href={linkHref} target="_blank" rel="noreferrer">{linkText}</a>,
      );
    } else if (boldText) {
      nodes.push(<strong key={key}>{boldText}</strong>);
    } else if (bareUrl) {
      // 문장 끝의 마침표·괄호 등은 주소에서 떼어낸다.
      const trailing = bareUrl.match(/[).,!?;:'"]+$/)?.[0] ?? "";
      const href = trailing ? bareUrl.slice(0, bareUrl.length - trailing.length) : bareUrl;
      nodes.push(
        <span key={key}>
          <a href={href} target="_blank" rel="noreferrer">{href}</a>
          {trailing}
        </span>,
      );
    }

    lastIndex = index + whole.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export async function generateMetadata({ params }: NoticeDetailPageProps) {
  const { id } = await params;
  const notice = await getNotice(id);

  if (!notice) {
    return { title: "공지사항" };
  }

  const description = (notice.content || "").split(/\n+/)[0]?.slice(0, 100) || "미래모빌리티 부문회 공지사항";
  const image = notice.imageUrl
    ? { url: toProxiedImageSrc(notice.imageUrl) }
    : { url: "/images/FutureMobility_Picture_wihtext.png", width: 1683, height: 935 };

  return {
    title: `${notice.title} | 공지사항`,
    description,
    openGraph: {
      title: notice.title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: notice.title,
      description,
      images: [image.url],
    },
  };
}

export async function generateStaticParams() {
  const notices = await getNotices();
  return notices.map((notice) => ({ id: notice.id }));
}

export default async function NoticeDetailPage({ params }: NoticeDetailPageProps) {
  const { id } = await params;
  const notices = await getNotices();
  const currentIndex = notices.findIndex((item) => item.id === id);
  const notice = currentIndex >= 0 ? notices[currentIndex] : await getNotice(id);

  if (!notice) {
    notFound();
  }

  const newerNotice = currentIndex > 0 ? notices[currentIndex - 1] : null;
  const olderNotice = currentIndex >= 0 && currentIndex < notices.length - 1 ? notices[currentIndex + 1] : null;

  const body = notice.content || "자세한 내용은 추후 안내드리겠습니다.";

  return (
    <main className="sub-shell">
      <SubHeader />

      <section className="board-hero compact">
        <p>NOTICE</p>
        <h1>공지사항</h1>
      </section>

      <article className="notice-detail">
        <header>
          <h2>{notice.title}</h2>
          <dl>
            <div><dt>등록일</dt><dd>{notice.date}</dd></div>
            {notice.attachmentUrl ? (
              <div>
                <dt>첨부파일</dt>
                <dd>
                  <a className="file-download" href={toDriveViewUrl(notice.attachmentUrl)} target="_blank" rel="noreferrer">
                    다운로드
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>
        </header>

        <div className="notice-body">
          {body.split(/\n+/).map((paragraph) => (
            <p key={paragraph}>{linkifyParagraph(paragraph, paragraph)}</p>
          ))}
          {notice.imageUrl ? (
            <ZoomableImage
              className="notice-image"
              src={toProxiedImageSrc(notice.imageUrl)}
              alt={`${notice.title} 관련 이미지`}
              downloadSrc={toImageDownloadSrc(notice.imageUrl, notice.title.trim())}
            />
          ) : null}
        </div>

        {newerNotice || olderNotice ? (
          <nav className="adjacent-nav" aria-label="다른 공지사항">
            {newerNotice ? (
              <Link className="adjacent-link" href={`/notices/${newerNotice.id}`}>
                <span className="adjacent-label">다음글</span>
                <span className="adjacent-title">{newerNotice.title}</span>
              </Link>
            ) : null}
            {olderNotice ? (
              <Link className="adjacent-link" href={`/notices/${olderNotice.id}`}>
                <span className="adjacent-label">이전글</span>
                <span className="adjacent-title">{olderNotice.title}</span>
              </Link>
            ) : null}
          </nav>
        ) : null}

        <footer>
          <Link href="/notices">목록</Link>
        </footer>
      </article>
    </main>
  );
}
