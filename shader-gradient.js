/*
 * ShaderGradient v2 hero background.
 * Shows an animated CSS liquid-gradient immediately and promotes the official
 * WebGL renderer when it mounts successfully.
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

    const markFallback = (host, error) => {
        host.dataset.shadergradient = "fallback";
        if (error) {
            console.error("ShaderGradient renderer failed; animated CSS fallback is active.", error);
        }
    };

    let React;
    let ReactDOM;
    let ShaderGradientModule;

    try {
        [React, ReactDOM, ShaderGradientModule] = await Promise.all([
            import("react"),
            import("react-dom/client"),
            import("@shadergradient/react")
        ]);
    } catch (error) {
        hosts.forEach((host) => markFallback(host, error));
        return;
    }

    const { createElement: h } = React;
    const { createRoot } = ReactDOM;
    const { ShaderGradient, ShaderGradientCanvas } = ShaderGradientModule;

    if (!React.Component || !ShaderGradient || !ShaderGradientCanvas || !createRoot) {
        hosts.forEach((host) => markFallback(host, new Error("ShaderGradient exports are missing.")));
        return;
    }

    // Catch render-time errors too. A try/catch around root.render() alone cannot catch
    // errors thrown later by the React renderer or WebGL canvas.
    class ShaderGradientBoundary extends React.Component {
        constructor(props) {
            super(props);
            this.state = { failed: false };
        }

        static getDerivedStateFromError() {
            return { failed: true };
        }

        componentDidCatch(error) {
            markFallback(this.props.host, error);
        }

        render() {
            return this.state.failed ? null : this.props.children;
        }
    }

    const isSmallScreen = window.matchMedia("(max-width: 760px)").matches;
    const pixelDensity = isSmallScreen
        ? 0.85
        : Math.min(window.devicePixelRatio || 1, 1.15);
    const roots = [];

    hosts.forEach((host) => {
        try {
            const scene = h(
                ShaderGradientCanvas,
                {
                    style: { position: "absolute", inset: 0, width: "100%", height: "100%" },
                    pixelDensity,
                    fov: 45,
                    pointerEvents: "none",
                    lazyLoad: false,
                    powerPreference: "low-power"
                },
                h(ShaderGradient, {
                    type: "waterPlane",
                    shader: "defaults",
                    animate: "on",
                    uTime: 0,
                    uSpeed: 0.16,
                    uStrength: 3.3,
                    uDensity: 1.15,
                    uFrequency: 0.9,
                    uAmplitude: 0.30,
                    color1: "#061E3B",
                    color2: "#087F9E",
                    color3: "#5047B8",
                    cAzimuthAngle: 180,
                    cPolarAngle: 76,
                    cDistance: 4.4,
                    cameraZoom: 1,
                    lightType: "3d",
                    brightness: 1.0,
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

            const root = createRoot(host, {
                onUncaughtError(error) {
                    markFallback(host, error);
                },
                onRecoverableError(error) {
                    console.warn("ShaderGradient recovered from a renderer warning:", error);
                }
            });
            roots.push(root);
            root.render(h(ShaderGradientBoundary, { host }, scene));

            // Only stop the CSS animation after the WebGL canvas has mounted.
            window.setTimeout(() => {
                if (host.dataset.shadergradient === "loading") {
                    const canvas = host.querySelector("canvas");
                    if (canvas && canvas.width > 0 && canvas.height > 0) {
                        host.dataset.shadergradient = "active";
                    } else {
                        markFallback(host, new Error("WebGL canvas did not mount."));
                    }
                }
            }, 4500);
        } catch (error) {
            markFallback(host, error);
        }
    });

    window.addEventListener("pagehide", () => {
        roots.forEach((root) => {
            try { root.unmount(); } catch (error) {}
        });
    }, { once: true });
})();
