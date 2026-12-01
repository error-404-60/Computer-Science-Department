/*
 * ShaderGradient v2 background for the top department banner on every page.
 * The CSS gradient is always present as a fallback, so the hero remains
 * readable when WebGL is unavailable or the CDN cannot be reached.
 */
(async () => {
    const heroes = Array.from(document.querySelectorAll("header.hero"));
    if (!heroes.length) return;

    const hosts = heroes.map((hero) => {
        let host = hero.querySelector(".shader-gradient-host");
        if (!host) {
            host = document.createElement("div");
            host.className = "shader-gradient-host";
            host.setAttribute("aria-hidden", "true");
            hero.insertBefore(host, hero.firstChild);
        }
        return host;
    });

    const useFallback = (error) => {
        hosts.forEach((host) => host.classList.add("shader-gradient-fallback"));
        if (error) {
            console.error("ShaderGradient could not start; keeping the CSS background.", error);
        }
    };

    try {
        const probe = document.createElement("canvas");
        const hasWebGL = Boolean(
            probe.getContext("webgl2", { powerPreference: "low-power" }) ||
            probe.getContext("webgl", { powerPreference: "low-power" })
        );
        if (!hasWebGL) {
            useFallback();
            return;
        }

        const [ReactModule, ReactDOMClient, ShaderGradientModule] = await Promise.all([
            import("react"),
            import("react-dom/client"),
            import("@shadergradient/react")
        ]);

        const createElement = ReactModule.createElement || ReactModule.default?.createElement;
        const createRoot = ReactDOMClient.createRoot;
        const { ShaderGradient, ShaderGradientCanvas } = ShaderGradientModule;

        if (
            typeof createElement !== "function" ||
            typeof createRoot !== "function" ||
            typeof ShaderGradient !== "function" ||
            typeof ShaderGradientCanvas !== "function"
        ) {
            throw new Error("The ShaderGradient module did not expose the expected React components.");
        }

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const smallScreen = window.matchMedia("(max-width: 760px)").matches;
        const pixelDensity = smallScreen
            ? 0.85
            : Math.min(window.devicePixelRatio || 1, 1.2);

        hosts.forEach((host) => {
            if (host.dataset.shaderGradientMounted === "true") return;

            const gradient = createElement(ShaderGradient, {
                type: "plane",
                animate: reducedMotion ? "off" : "on",
                uTime: 0,
                uSpeed: 0.24,
                uStrength: 2.8,
                uDensity: 1.15,
                uFrequency: 3.2,
                uAmplitude: 0.85,
                color1: "#10265a",
                color2: "#087fae",
                color3: "#35b6d0",
                cAzimuthAngle: 180,
                cPolarAngle: 90,
                cDistance: 3.6,
                cameraZoom: 1,
                lightType: "3d",
                brightness: 1,
                grain: "off",
                positionX: -1.4,
                positionY: 0,
                positionZ: 0,
                rotationX: 0,
                rotationY: 10,
                rotationZ: 50,
                reflection: 0.12,
                shader: "defaults"
            });

            const scene = createElement(
                ShaderGradientCanvas,
                {
                    style: {
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%"
                    },
                    pixelDensity,
                    fov: 45,
                    pointerEvents: "none",
                    lazyLoad: true,
                    threshold: 0.08,
                    rootMargin: "140px",
                    powerPreference: "low-power"
                },
                gradient
            );

            const root = createRoot(host);
            root.render(scene);
            host.dataset.shaderGradientMounted = "true";
        });
    } catch (error) {
        useFallback(error);
    }
})();
