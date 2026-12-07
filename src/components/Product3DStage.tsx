"use client";

import React, { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

interface Product3DStageProps {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
}

export default function Product3DStage({
  src,
  alt,
  priority = false,
  className = "h-64",
}: Product3DStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { stiffness: 220, damping: 24 };
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), springConfig);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-12, 12]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(px);
    y.set(py);
  };  

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1000 }}
      className={`relative w-full flex items-center justify-center select-none bg-white ${className}`}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
        }}
        whileHover={{ scale: 1.04 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="relative h-full w-full flex items-center justify-center"
      >
        <div className="relative h-full w-full p-4">
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            className="object-contain p-2"
          />
        </div>
      </motion.div>
    </div>
  );
}
