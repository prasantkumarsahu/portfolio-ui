import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import { cn } from "./cn";

type Style = {
    variant?: "primary" | "secondary";
    size?: "md" | "lg" | "icon";
};

type ButtonProps = Style & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type LinkProps = Style & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

const variants = {
    primary:
        "bg-accent text-white border-accent hover:bg-accent-hover hover:border-accent-hover hover:shadow-[0_8px_20px_-8px_var(--accent)]",
    secondary: "bg-canvas text-ink border-line hover:bg-subtle",
};

const sizes = {
    md: "h-10 px-4",
    lg: "h-12 px-5",
    icon: "size-10",
};

export const buttonClasses = ({ variant = "secondary", size = "md" }: Style, className?: string) =>
    cn(
        "group/btn inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border text-sm font-medium whitespace-nowrap",
        "cursor-pointer transition-[color,background-color,border-color,transform,box-shadow] duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        sizes[size],
        className,
    );

/** A button, or a link styled as one when given `href` (site paths use client-side navigation). */
export default function Button(props: ButtonProps | LinkProps) {
    if (props.href !== undefined) {
        const { variant, size, className, href, ...rest } = props;
        const classes = buttonClasses({ variant, size }, className);
        // Files, other sites, in-page anchors and downloads are plain links
        const plain = !href.startsWith("/") || href.includes(".") || rest.download !== undefined || rest.target;
        return plain ? (
            <a href={href} className={classes} {...rest} />
        ) : (
            <Link href={href} className={classes} {...rest} />
        );
    }
    const { variant, size, className, type = "button", ...rest } = props;
    return <button type={type} className={buttonClasses({ variant, size }, className)} {...rest} />;
}
