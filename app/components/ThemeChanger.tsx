"use client";

import { useEffect, useState } from "react";
import { IconButton } from "@radix-ui/themes";
import { MoonIcon, SunIcon } from "@radix-ui/react-icons";
import { useTheme } from "next-themes";

interface ThemeChangerProps {
  iconSize: number;
}

export function ThemeChanger({ iconSize }: ThemeChangerProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLight = mounted ? resolvedTheme === "light" : false;

  return (
    <IconButton
      size="4"
      variant="ghost"
      onClick={() => setTheme(isLight ? "dark" : "light")}
      aria-label="切换主题"
    >
      {isLight ? (
        <MoonIcon width={iconSize} height={iconSize} />
      ) : (
        <SunIcon width={iconSize} height={iconSize} />
      )}
    </IconButton>
  );
}
