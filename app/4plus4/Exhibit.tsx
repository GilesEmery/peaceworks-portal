"use client";

import { useEffect, useRef } from "react";
import { mountExplorer } from "./explorer.mjs";
import markup from "./markup";

export default function Exhibit() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (root.current) return mountExplorer(root.current);
  }, []);
  return (
    <div className="fourbyfour-exhibit" ref={root} dangerouslySetInnerHTML={{ __html: markup }} />
  );
}
