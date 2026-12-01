/*
 * Official ShaderGradient v2 renderer, used as a decorative hero background.
 * A CSS gradient remains visible if WebGL or the CDN cannot initialize.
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

    const markFallback = (reason) => {
        hosts.forEach((host) => {
            host.dataset.shadergradient = "fallback";
        });
        if (reason) {
            console.warn("ShaderGradient is using the CSS fallback:", reason);
        }
    };

    // Avoid downloading the renderer on browsers without WebGL support.
    try {
        const testCanvas = document.createElement("canvas");
        const testContext =
            testCanvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ||
            testCanvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
        if (!testContext) {
            markFallback("WebGL is unavailable on this device.");
            return;
        }
        const loseContext = testContext.getExtension("WEBGL_lose_context");
        if (loseContext) loseContext.loseContext();
    } catch (error) {
        markFallback(error);
        return;
    }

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
            ? 0.72
            : Math.min(window.devicePixelRatio || 1, 1.15);

        hosts.forEach((host) => {
            const scene = h(
                ShaderGradientCanvas,
                {
                    style: { position: "absolute", inset: 0, width: "100%", height: "100%" },
                    pixelDensity,
                    fov: 45,
                    pointerEvents: "none",
                    lazyLoad: true,
                    threshold: 0.02,
                    rootMargin: "180px",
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

            createRoot(host).render(scene);
            host.dataset.shadergradient = "loading";
        });
    } catch (error) {
        // Preserve the visual fallback and expose the actual reason in DevTools.
        markFallback(error && (error.stack || error.message || String(error)));
    }
})();
