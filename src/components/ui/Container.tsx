import type { HTMLAttributes } from "react";
import { cn } from "./cn";

export default function Container({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
    return <div className={cn("mx-auto w-full max-w-312 px-6", className)} {...rest} />;
}
