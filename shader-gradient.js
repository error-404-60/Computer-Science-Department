/*
 * Official ShaderGradient v2 background integration.
 * The static CSS gradient remains as a fallback if WebGL or the CDN is unavailable.
 */
(async () => {
    const heroes = Array.from(document.querySelectorAll(".hero"));
    if (!heroes.length) return;

    try {
        const [React, ReactDOM, ShaderGradientModule] = await Promise.all([
            import("react"),
            import("react-dom/client"),
            import("@shadergradient/react")
        ]);

        const { createElement: h } = React;
        const { createRoot } = ReactDOM;
        const { ShaderGradient, ShaderGradientCanvas } = ShaderGradientModule;

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const isSmallScreen = window.matchMedia("(max-width: 760px)").matches;
        const pixelDensity = isSmallScreen ? 0.85 : Math.min(window.devicePixelRatio || 1, 1.2);

        heroes.forEach((hero) => {
            if (hero.querySelector(".shader-gradient-host")) return;

            const host = document.createElement("div");
            host.className = "shader-gradient-host";
            host.setAttribute("aria-hidden", "true");
            hero.prepend(host);

            const scene = h(
                ShaderGradientCanvas,
                {
                    style: { position: "absolute", inset: 0, width: "100%", height: "100%" },
                    pixelDensity,
                    fov: 45,
                    pointerEvents: "none",
                    lazyLoad: true,
                    threshold: 0.08,
                    rootMargin: "120px",
                    powerPreference: "low-power"
                },
                h(ShaderGradient, {
                    type: "plane",
                    animate: reducedMotion ? "off" : "on",
                    uTime: 0,
                    uSpeed: 0.22,
                    uStrength: 2.8,
                    uDensity: 1.15,
                    uFrequency: 3.2,
                    uAmplitude: 0.85,
                    color1: "#06244b",
                    color2: "#087fae",
                    color3: "#405bd0",
                    cAzimuthAngle: 180,
                    cPolarAngle: 90,
                    cDistance: 3.6,
                    cameraZoom: 1,
                    lightType: "3d",
                    brightness: 0.95,
                    grain: "off",
                    positionX: -1.4,
                    positionY: 0,
                    positionZ: 0,
                    rotationX: 0,
                    rotationY: 10,
                    rotationZ: 50,
                    reflection: 0.15,
                    shader: "defaults",
                    enableTransition: false
                })
            );

            createRoot(host).render(scene);
        });
    } catch (error) {
        // Leave the page readable and attractive using the CSS fallback.
        console.warn("ShaderGradient unavailable; keeping the CSS fallback.", error);
    }
})();
