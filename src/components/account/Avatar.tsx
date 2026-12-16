import { cn } from "../ui/cn";

/** A visitor's picture from GitHub or Google, or their initial. */
export default function Avatar({ name, src, className }: { name: string; src?: string | null; className?: string }) {
    const base = cn("inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-subtle", className);
    if (src) {
        // Hosted by GitHub or Google; plain img so no image domains need configuring
        // eslint-disable-next-line @next/next/no-img-element
        return <img src={src} alt="" referrerPolicy="no-referrer" className={cn(base, "object-cover")} />;
    }
    return (
        <span aria-hidden="true" className={cn(base, "text-xs font-medium text-ink uppercase")}>
            {name.trim().charAt(0) || "?"}
        </span>
    );
}
