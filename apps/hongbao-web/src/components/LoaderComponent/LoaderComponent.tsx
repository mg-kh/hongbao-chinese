"use client";

import { cn } from "@/utils/cn";
import { Center } from "@mantine/core";
import dynamic from "next/dynamic";
import React from "react";

// The Lottie engine needs the DOM, so render it on the client only.
const Lottie = dynamic(() => import("lottie-react").then((m) => m.Lottie), {
  ssr: false,
});

interface Props {
  h?: number | string;
  size?: number;
  wrapperClass?: string;
}

const LoaderComponent: React.FC<Props> = ({
  h = 100,
  size = 120,
  wrapperClass = "",
}) => {
  return (
    <Center
      className={cn(wrapperClass)}
      h={h}
      role="status"
      aria-label="Loading"
    >
      <div style={{ width: size, height: size }}>
        <Lottie
          src="/assets/hongbao-loading.json"
          autoplay
          loop
          className="h-full w-full"
        />
      </div>
    </Center>
  );
};

export default LoaderComponent;
