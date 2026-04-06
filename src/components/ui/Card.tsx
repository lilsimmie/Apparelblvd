import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  header?: ReactNode;
}

export default function Card({ children, className, header }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-neutral-200 bg-white shadow-sm",
        className
      )}
    >
      {header && (
        <div className="border-b border-neutral-200 px-6 py-4">
          {typeof header === "string" ? (
            <h3 className="text-lg font-semibold text-black">{header}</h3>
          ) : (
            header
          )}
        </div>
      )}
      <div className="px-6 py-4">{children}</div>
    </div>
  );
}
