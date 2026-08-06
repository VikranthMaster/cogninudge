"use client";

import Image from "next/image";

export function AssessmentImageCard({
  src,
  alt,
  instruction,
  children,
}: {
  src: string;
  alt: string;
  instruction?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="ace-image-card">
      <div className="assessment-img-wrap">
        <Image
          src={src}
          alt={alt}
          width={480}
          height={360}
          className="assessment-img"
          style={{ width: "auto", height: "auto" }}
          // unoptimized
        />
      </div>
      {instruction && <p className="img-instruction">{instruction}</p>}
      {children}
    </div>
  );
}
