"use client";

import { useState } from "react";
import ImageLightbox from "@/components/ImageLightbox";

type ZoomableImageProps = {
  className?: string;
  src: string;
  alt: string;
  downloadSrc?: string;
};

// 한 장짜리 사진(공지 본문 이미지, 학술대회 대표 이미지)을 눌러서 크게 보고 받을 수 있게 한다.
export default function ZoomableImage({ className, src, alt, downloadSrc }: ZoomableImageProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="zoomable-image" onClick={() => setOpen(true)} aria-label={`${alt} 크게 보기`}>
        <img className={className} src={src} alt={alt} referrerPolicy="no-referrer" />
      </button>
      {open ? (
        <ImageLightbox images={[{ src, alt, downloadSrc }]} startIndex={0} onClose={() => setOpen(false)} />
      ) : null}
    </>
  );
}
