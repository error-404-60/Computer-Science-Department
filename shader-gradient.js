/*
 * ShaderGradient v2 background integration.
 * The CSS gradient is mounted first so the hero always has a background,
 * even if WebGL or an external module cannot load.
 */
(async () => {
    const heroes = Array.from(document.querySelectorAll(".hero"));
    if (!heroes.length) return;

    const hosts = heroes.map((hero) => {
        let host = hero.querySelector(".shader-gradient-host");
        if (!host) {
            host = document.createElement("div");
            host.className = "shader-gradient-host";
            host.setAttribute("aria-hidden", "true");
            hero.prepend(host);
        }
        return host;
    });

    try {
        const [React, ReactDOM, ShaderGradientModule] = await Promise.all([
            import("react"),
            import("react-dom/client"),
            import("@shadergradient/react")
        ]);

        const { createElement: h } = React;
        const { createRoot } = ReactDOM;
        const { ShaderGradient, ShaderGradientCanvas } = ShaderGradientModule;

        if (!ShaderGradient || !ShaderGradientCanvas || !createRoot) {
            throw new Error("ShaderGradient exports were not found in the loaded module.");
        }

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const isSmallScreen = window.matchMedia("(max-width: 760px)").matches;
        const pixelDensity = isSmallScreen ? 0.85 : Math.min(window.devicePixelRatio || 1, 1.2);

        hosts.forEach((host) => {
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
        // Keep the CSS gradient mounted and make the failure visible in DevTools.
        console.error("ShaderGradient could not start; using the CSS background fallback.", error);
    }
})();
