import * as THREE from "three";
import { gsap } from "gsap";
import type { CalculatorProps } from "../Calculator";
import { createCalculatorMeshes } from "./mesh";

export function mountCalculatorScene(
  host: HTMLDivElement,
  fallback: HTMLDivElement,
  props: CalculatorProps,
  textureId: string,
) {
  const { family, view } = props;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch {
    return;
  }

  let disposed = false,
    visible = false,
    ticking = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 100);
  const model = new THREE.Group();
  scene.add(model);
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      matchMedia("(pointer: coarse)").matches ? 1.25 : 1.5,
    ),
  );
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0, 0);
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y";
  host.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xf1f5ff, 0x8b8c99, 2.2));
  const keyLight = new THREE.DirectionalLight(0xffffff, 3);
  keyLight.position.set(-5, 8, 9);
  const rimLight = new THREE.DirectionalLight(0xcbd7ff, 2);
  rimLight.position.set(6, 2, -3);
  scene.add(keyLight, rimLight);

  const base = {
    x: view === "screen" ? 0 : -0.1,
    y:
      view === "screen"
        ? 0
        : family === "es-plus"
          ? -0.3
          : family === "classwiz-cw"
            ? 0.3
            : -0.08,
    z:
      view === "screen"
        ? 0
        : family === "es-plus"
          ? -0.1
          : family === "classwiz-cw"
            ? 0.1
            : 0.025,
  };
  const aim = { x: base.x, y: base.y };
  model.rotation.set(base.x, base.y, base.z);
  const render = () => {
    if (!disposed && visible && !document.hidden)
      renderer.render(scene, camera);
  };
  const tick = () => {
    const smoothing = 1 - Math.pow(0.8, gsap.ticker.deltaRatio());
    model.rotation.x += (aim.x - model.rotation.x) * smoothing;
    model.rotation.y += (aim.y - model.rotation.y) * smoothing;
    render();
    if (
      Math.abs(aim.x - model.rotation.x) + Math.abs(aim.y - model.rotation.y) <
      0.0002
    ) {
      gsap.ticker.remove(tick);
      ticking = false;
    }
  };
  const requestRender = () => {
    if (!disposed && visible && !document.hidden && !ticking) {
      ticking = true;
      gsap.ticker.add(tick);
    }
  };
  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    if (view === "screen") {
      const fovScale = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const padding = 1.25;
      const screenY = 1.715;
      camera.position.set(
        0,
        screenY,
        Math.max(
          (0.94 * padding) / fovScale,
          (2.28 * padding) / (fovScale * camera.aspect),
        ),
      );
      camera.lookAt(0, screenY, 0);
    } else {
      camera.position.set(
        0,
        0,
        Math.max(7.3, 3.9 / camera.aspect) /
          (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))),
      );
      camera.lookAt(0, 0, 0);
    }
    camera.updateProjectionMatrix();
    render();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) requestRender();
    else {
      gsap.ticker.remove(tick);
      ticking = false;
    }
  });
  intersection.observe(host);
  const visibility = () => {
    if (document.hidden) {
      gsap.ticker.remove(tick);
      ticking = false;
    } else requestRender();
  };
  document.addEventListener("visibilitychange", visibility);
  const pointerMove = (event: PointerEvent) => {
    if (view === "screen" || event.pointerType !== "mouse") return;
    const bounds = host.getBoundingClientRect();
    aim.y =
      base.y + ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.35;
    aim.x =
      base.x + ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.16;
    requestRender();
  };
  const reset = () => {
    aim.x = base.x;
    aim.y = base.y;
    requestRender();
  };
  host.addEventListener("pointermove", pointerMove);
  host.addEventListener("pointerleave", reset);
  const contextLost = (event: Event) => {
    event.preventDefault();
    fallback.style.visibility = "visible";
    renderer.domElement.style.visibility = "hidden";
  };
  renderer.domElement.addEventListener("webglcontextlost", contextLost);

  const disposeMeshes = createCalculatorMeshes(
    scene,
    model,
    renderer,
    host,
    props,
    textureId,
    () => {
      if (disposed) return;
      fallback.style.visibility = "hidden";
      host.dataset.ready = "true";
      host.dataset.meshes = String(model.children.length);
      resize();
      requestRender();
    },
  );
  resize();

  return () => {
    disposed = true;
    gsap.ticker.remove(tick);
    resizeObserver.disconnect();
    intersection.disconnect();
    document.removeEventListener("visibilitychange", visibility);
    host.removeEventListener("pointermove", pointerMove);
    host.removeEventListener("pointerleave", reset);
    renderer.domElement.removeEventListener("webglcontextlost", contextLost);
    disposeMeshes();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    delete host.dataset.ready;
    delete host.dataset.meshes;
    fallback.style.visibility = "visible";
  };
}
