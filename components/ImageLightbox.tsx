"use client";

import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { createPortal } from "react-dom";

export type LightboxImage = {
  src: string;
  alt: string;
  downloadSrc?: string;
  // 사이트에 직접 올린 파일처럼 서버가 파일명을 정해주지 않을 때 쓰는 저장 이름.
  downloadName?: string;
};

type ImageLightboxProps = {
  images: LightboxImage[];
  startIndex: number;
  onClose: () => void;
};

// 사진을 화면 위에 크게 띄우는 확대 보기. 좌우 화살표(키보드·버튼·스와이프)로 넘기고,
// ESC나 바깥 영역을 누르면 닫힌다.
// 리플렛처럼 세로로 긴 이미지는 화면 높이에 맞추면 글씨를 읽을 수 없을 만큼 작아진다.
// 이 비율(세로/가로)을 넘으면 가로 폭에 맞추고 세로로 스크롤하게 한다.
const TALL_IMAGE_RATIO = 1.6;

export default function ImageLightbox({ images, startIndex, onClose }: ImageLightboxProps) {
  const [index, setIndex] = useState(startIndex);
  const [tallSrc, setTallSrc] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number | null>(null);
  const total = images.length;
  const image = images[index];
  const canNavigate = total > 1;

  const goToPrevious = useCallback(() => {
    setIndex((value) => (value - 1 + total) % total);
  }, [total]);

  const goToNext = useCallback(() => {
    setIndex((value) => (value + 1) % total);
  }, [total]);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft" && canNavigate) {
        goToPrevious();
      } else if (event.key === "ArrowRight" && canNavigate) {
        goToNext();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canNavigate, goToNext, goToPrevious, onClose]);

  function handleTouchStart(event: TouchEvent) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: TouchEvent) {
    const startX = touchStartX.current;
    touchStartX.current = null;
    const endX = event.changedTouches[0]?.clientX;

    if (!canNavigate || startX === null || endX === undefined || Math.abs(endX - startX) < 50) {
      return;
    }

    if (endX < startX) {
      goToNext();
    } else {
      goToPrevious();
    }
  }

  if (!image) {
    return null;
  }

  // 같은 사이트 주소면 바로 저장되고, 외부 주소는 새 탭에서 열어 저장하게 둔다.
  const sameOrigin = image.downloadSrc?.startsWith("/");

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="사진 크게 보기"
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="lightbox-bar" onClick={(event) => event.stopPropagation()}>
        <span className="lightbox-count">{canNavigate ? `${index + 1} / ${total}` : ""}</span>
        <div className="lightbox-actions">
          {image.downloadSrc ? (
            <a
              className="lightbox-download"
              href={image.downloadSrc}
              download={image.downloadName || ""}
              target={sameOrigin ? undefined : "_blank"}
              rel={sameOrigin ? undefined : "noreferrer"}
            >
              다운로드
            </a>
          ) : null}
          <button type="button" className="lightbox-close" onClick={onClose} ref={closeButtonRef} aria-label="닫기">
            ✕
          </button>
        </div>
      </div>

      <figure className={`lightbox-stage${tallSrc === image.src ? " is-tall" : ""}`} key={image.src}>
        <img
          src={image.src}
          alt={image.alt}
          referrerPolicy="no-referrer"
          onClick={(event) => event.stopPropagation()}
          onLoad={(event) => {
            const { naturalWidth, naturalHeight } = event.currentTarget;
            if (naturalWidth > 0 && naturalHeight / naturalWidth > TALL_IMAGE_RATIO) {
              setTallSrc(image.src);
            }
          }}
        />
      </figure>

      {canNavigate ? (
        <>
          <button
            type="button"
            className="lightbox-nav lightbox-prev"
            onClick={(event) => {
              event.stopPropagation();
              goToPrevious();
            }}
            aria-label="이전 사진"
          >
            ‹
          </button>
          <button
            type="button"
            className="lightbox-nav lightbox-next"
            onClick={(event) => {
              event.stopPropagation();
              goToNext();
            }}
            aria-label="다음 사진"
          >
            ›
          </button>
        </>
      ) : null}
    </div>,
    document.body,
  );
}
