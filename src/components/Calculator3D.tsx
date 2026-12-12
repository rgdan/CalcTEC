import { useEffect, useId, useRef, useState } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { gsap } from "gsap";
import {
  Calculator,
  calculatorArtwork,
  type CalculatorProps,
} from "./Calculator";

function roundedShape(width: number, height: number, radius: number) {
  const x = -width / 2,
    y = -height / 2,
    r = Math.min(radius, width / 2, height / 2);
  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function textureFace(shape: THREE.Shape) {
  const geometry = new THREE.ShapeGeometry(shape, 12);
  const position = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  for (let i = 0; i < position.count; i++)
    uv.setXY(
      i,
      (position.getX(i) + 1.5) / 3,
      (position.getY(i) + 3.2) / 6.4,
    );
  return geometry;
}

function instrumentShape(shape: THREE.Shape) {
  const points = shape
    .getPoints(12)
    .map(
      (point) => new THREE.Vector2(point.x / 100 - 1.5, 3.2 - point.y / 100),
    );
  return new THREE.Shape(points.reverse());
}

export default function Calculator3D(props: CalculatorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const [activated, setActivated] = useState(false);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const { family, modelLabel, screen, highlighted = [] } = props;
  const keySignature = highlighted.join("|");

  useEffect(() => {
    if (!hostRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActivated(true);
          observer.disconnect();
        }
      },
      { rootMargin: "160px" },
    );
    observer.observe(hostRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || reduced || !activated) return;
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
    const geometries: THREE.BufferGeometry[] = [],
      materials: THREE.Material[] = [],
      textures: THREE.Texture[] = [];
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
      x: -0.1,
      y: family === "es-plus" ? -0.3 : family === "classwiz-cw" ? 0.3 : -0.08,
      z: family === "es-plus" ? -0.1 : family === "classwiz-cw" ? 0.1 : 0.025,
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
        Math.abs(aim.x - model.rotation.x) +
          Math.abs(aim.y - model.rotation.y) <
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
      camera.position.set(
        0,
        0,
        Math.max(7.3, 3.9 / camera.aspect) /
          (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))),
      );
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
      if (event.pointerType !== "mouse") return;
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
      if (fallbackRef.current) fallbackRef.current.style.visibility = "visible";
      renderer.domElement.style.visibility = "hidden";
    };
    renderer.domElement.addEventListener("webglcontextlost", contextLost);

    const source = calculatorArtwork(props, `texture${id}`);
    const paths = new SVGLoader()
      .parse(source)
      .paths.map((path) => ({ path, node: path.userData!.node as Element }));
    const outlinePath = paths.find(
      ({ node }) => node.getAttribute("data-case") === "outline",
    );
    const outline = outlinePath
      ? instrumentShape(outlinePath.path.toShapes()[0])
      : roundedShape(2.8, 6.24, 0.35);
    const displayPath = paths.find(({ node }) => node.id.endsWith("-display"));
    const displayShape = displayPath
      ? instrumentShape(displayPath.path.toShapes()[0])
      : undefined;
    const keys = paths
      .filter(
        ({ node }) =>
          node.classList.contains("key-cap") ||
          node.getAttribute("data-part") === "navigation-base",
      )
      .flatMap(({ path, node }) => {
        const key = node.closest("[data-key]")?.getAttribute("data-key");
        const fill = node.getAttribute("fill") ?? "#303437";
        return path.toShapes().map((shape) => ({
          shape: instrumentShape(shape),
          depth:
            node.getAttribute("data-part") === "navigation-base"
              ? 0.025
              : 0.055,
          color:
            key && highlighted.includes(key)
              ? "#f2c14b"
              : fill.startsWith("url")
                ? family === "es-plus"
                  ? "#8b85a6"
                  : "#a5aaa5"
                : fill,
        }));
      });
    const image = new Image();
    let objectUrl: string | null = URL.createObjectURL(
      new Blob([source], { type: "image/svg+xml" }),
    );
    image.onload = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = null;
      if (disposed) return;
      const canvas = document.createElement("canvas");
      canvas.width = host.clientWidth < 500 ? 600 : 900;
      canvas.height = (canvas.width * 640) / 300;
      const context = canvas.getContext("2d");
      if (!context) return;
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(
        4,
        renderer.capabilities.getMaxAnisotropy(),
      );
      textures.push(texture);
      const faceMaterial = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        toneMapped: false,
      });
      const bodyMaterial = new THREE.MeshStandardMaterial({
        color:
          family === "es-plus"
            ? "#4a4569"
            : family === "classwiz-x"
              ? "#c6c8c9"
              : "#25272e",
        roughness: 0.4,
        metalness: 0.15,
      });
      materials.push(faceMaterial, bodyMaterial);
      const bodyGeometry = new THREE.ExtrudeGeometry(outline, {
        depth: 0.3,
        bevelEnabled: true,
        bevelSize: 0.055,
        bevelThickness: 0.055,
        bevelSegments: 4,
        curveSegments: 16,
      });
      geometries.push(bodyGeometry);
      const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
      body.position.z = -0.3;
      model.add(body);
      const front = outline.clone();
      if (displayShape)
        front.holes.push(new THREE.Path(displayShape.getPoints()));
      const faceGeometry = textureFace(front);
      geometries.push(faceGeometry);
      const face = new THREE.Mesh(faceGeometry, faceMaterial);
      face.position.z = 0.065;
      model.add(face);
      if (displayShape) {
        const displayGeometry = textureFace(displayShape);
        geometries.push(displayGeometry);
        const display = new THREE.Mesh(displayGeometry, faceMaterial);
        display.position.z = 0.06;
        model.add(display);
      }
      for (const key of keys) {
        const sideGeometry = new THREE.ExtrudeGeometry(key.shape, {
          depth: key.depth,
          bevelEnabled: true,
          bevelSize: 0.008,
          bevelThickness: 0.008,
          bevelSegments: 2,
          curveSegments: 6,
        });
        const sideMaterial = new THREE.MeshStandardMaterial({
          color: key.color,
          roughness: 0.5,
        });
        const capGeometry = textureFace(key.shape);
        geometries.push(sideGeometry, capGeometry);
        materials.push(sideMaterial);
        const side = new THREE.Mesh(sideGeometry, sideMaterial);
        side.position.z = 0.07;
        const cap = new THREE.Mesh(capGeometry, faceMaterial);
        cap.position.z = 0.07 + key.depth + 0.01;
        model.add(side, cap);
      }
      // A baked studio shadow grounds the instrument without a continuous shadow-map render.
      const shadowCanvas = document.createElement("canvas");
      shadowCanvas.width = 128;
      shadowCanvas.height = 128;
      const shadowContext = shadowCanvas.getContext("2d")!;
      const gradient = shadowContext.createRadialGradient(
        64,
        64,
        4,
        64,
        64,
        64,
      );
      gradient.addColorStop(0, "rgba(10,15,30,.24)");
      gradient.addColorStop(1, "rgba(10,15,30,0)");
      shadowContext.fillStyle = gradient;
      shadowContext.fillRect(0, 0, 128, 128);
      const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
      textures.push(shadowTexture);
      const shadowMaterial = new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        depthWrite: false,
      });
      materials.push(shadowMaterial);
      const shadowGeometry = new THREE.PlaneGeometry(4.5, 1.3);
      geometries.push(shadowGeometry);
      const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
      shadow.position.set(0.12, -3.2, -0.5);
      scene.add(shadow);
      if (fallbackRef.current) fallbackRef.current.style.visibility = "hidden";
      host.dataset.ready = "true";
      host.dataset.meshes = String(model.children.length);
      resize();
      requestRender();
    };
    image.src = objectUrl;
    image.onerror = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = null;
    };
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
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      image.onload = null;
      geometries.forEach((item) => item.dispose());
      materials.forEach((item) => item.dispose());
      textures.forEach((item) => item.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
      delete host.dataset.ready;
      if (fallbackRef.current) fallbackRef.current.style.visibility = "visible";
    };
  }, [family, modelLabel, screen, keySignature, reduced, activated]);

  return (
    <div
      ref={hostRef}
      className="calculator-3d"
      role="img"
      aria-label={`${modelLabel ?? family}${screen ? `. Pantalla: ${screen}` : ""}`}
    >
      <div
        ref={fallbackRef}
        className="calculator-3d-fallback"
        aria-hidden="true"
      >
        <Calculator {...props} />
      </div>
    </div>
  );
}
