// Page-wide interaction motion: scroll reveal, header scroll state and the card
// spotlight. Styles live in app/globals.css. PageEffects runs these after every
// navigation; each element is set up once.

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export const prefersReducedMotion = reducedMotion;

/** Reveals [data-reveal] elements as they scroll into view. Returns a cleanup. */
export function initReveal(): () => void {
    const targets = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)")];

    if (!("IntersectionObserver" in window) || reducedMotion()) {
        targets.forEach((el) => el.classList.add("is-visible"));
        return () => {};
    }

    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
}

/** Marks the header once the page has scrolled. Returns a cleanup. */
export function initHeader(): () => void {
    const header = document.querySelector<HTMLElement>("[data-header]");
    if (!header) return () => {};

    const update = () => header.toggleAttribute("data-scrolled", window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
}

/** Cards with [data-spotlight] follow the pointer with a soft highlight. */
export function initSpotlight() {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    document.querySelectorAll<HTMLElement>("[data-spotlight]:not([data-spotlight-ready])").forEach((card) => {
        card.dataset.spotlightReady = "";
        card.addEventListener("pointermove", (event) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
            card.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
        });
    });
}

/** Fade-and-rise a list of elements in, staggered (used when filters or tabs change). */
export function staggerIn(elements: Iterable<Element>, step = 50) {
    if (reducedMotion()) return;

    let i = 0;
    for (const el of elements) {
        el.animate(
            [
                { opacity: 0, transform: "translateY(10px)" },
                { opacity: 1, transform: "none" },
            ],
            { duration: 450, delay: i++ * step, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
        );
    }
}
