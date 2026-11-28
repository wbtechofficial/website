"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import ScreenLoader from "@/components/custom/screen-loader";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { cn } from "@/lib/utils";

interface ScreenLoaderContextType {
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const ScreenLoaderContext = createContext<ScreenLoaderContextType | undefined>(
  undefined,
);

export function ScreenLoaderProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoading, setIsLoading] = useState(true);
  const isMounted = useIsMounted();
  const [showDOM, setShowDOM] = useState(true);

  const [childrenMounted, setChildrenMounted] = useState(false);
  const [childrenFadeClass, setChildrenFadeClass] = useState("opacity-0");

  useEffect(() => {
    if (!isLoading) {
      const mountFrame = requestAnimationFrame(() => {
        setChildrenMounted(true);
      });
      const childrenFadeTimer = setTimeout(() => {
        setChildrenFadeClass("opacity-100");
      }, 50);

      const loaderDomTimer = setTimeout(() => {
        setShowDOM(false);
      }, 500);

      return () => {
        cancelAnimationFrame(mountFrame);
        clearTimeout(childrenFadeTimer);
        clearTimeout(loaderDomTimer);
      };
    }

    const resetFrame = requestAnimationFrame(() => {
      setShowDOM(true);
      setChildrenMounted(false);
      setChildrenFadeClass("opacity-0");
    });

    return () => {
      cancelAnimationFrame(resetFrame);
    };
  }, [isLoading]);

  const shouldRenderChildren = !isMounted || childrenMounted;

  return (
    <ScreenLoaderContext.Provider value={{ isLoading, setIsLoading }}>
      <div
        className={cn(
          "transition-opacity duration-700 ease-in-out",
          childrenFadeClass,
        )}
      >
        {shouldRenderChildren && children}
      </div>
      {isMounted && showDOM && (
        <ScreenLoader onComplete={() => setIsLoading(false)} />
      )}
    </ScreenLoaderContext.Provider>
  );
}

export function useScreenLoader() {
  const context = useContext(ScreenLoaderContext);
  if (context === undefined) {
    throw new Error(
      "useScreenLoader must be used within a ScreenLoaderProvider",
    );
  }
  return context;
}
