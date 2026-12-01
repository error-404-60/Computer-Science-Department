/*
 * Official ShaderGradient v2 renderer, used as a decorative hero background.
 * The animated CSS fallback remains active if WebGL or the CDN cannot initialize.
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
        host.dataset.shadergradient = "loading";
        return host;
    });

    const markFallback = (reason) => {
        hosts.forEach((host) => {
            host.dataset.shadergradient = "fallback";
        });
        if (reason) {
            console.warn("ShaderGradient is using the animated CSS fallback:", reason);
        }
    };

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
            throw new Error("ShaderGradient renderer exports were not found.");
        }

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const isSmallScreen = window.matchMedia("(max-width: 760px)").matches;
        const pixelDensity = isSmallScreen
            ? 0.9
            : Math.min(window.devicePixelRatio || 1, 1.2);

        hosts.forEach((host) => {
            const scene = h(
                ShaderGradientCanvas,
                {
                    style: { position: "absolute", inset: 0, width: "100%", height: "100%" },
                    pixelDensity,
                    fov: 45,
                    pointerEvents: "none",
                    // The hero is the primary visual area; render it as soon as the page loads.
                    lazyLoad: false,
                    powerPreference: "low-power"
                },
                h(ShaderGradient, {
                    type: "waterPlane",
                    shader: "defaults",
                    animate: reducedMotion ? "off" : "on",
                    uTime: 0,
                    uSpeed: 0.18,
                    uStrength: 3.3,
                    uDensity: 1.2,
                    uFrequency: 0.9,
                    uAmplitude: 0.32,
                    color1: "#06264A",
                    color2: "#078FAE",
                    color3: "#6558D8",
                    cAzimuthAngle: 180,
                    cPolarAngle: 76,
                    cDistance: 4.4,
                    cameraZoom: 1,
                    lightType: "3d",
                    brightness: 1.08,
                    grain: "off",
                    reflection: 0.22,
                    positionX: -0.15,
                    positionY: 0.55,
                    positionZ: 0,
                    rotationX: 30,
                    rotationY: 0,
                    rotationZ: -12,
                    enableTransition: false
                })
            );

            const root = createRoot(host);
            root.render(scene);
            host.dataset.shadergradient = "active";
        });
    } catch (error) {
        // A moving CSS gradient still gives the hero motion if WebGL or CDN modules fail.
        markFallback(error && (error.stack || error.message || String(error)));
    }
})();
