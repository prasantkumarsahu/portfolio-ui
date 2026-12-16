/** Joins class names, skipping empty ones (the `class:list` of the Astro version). */
export const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");
