import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { calculatorArtwork, type CalculatorProps } from "../Calculator";
import { calculatorModels } from "../calculator-models";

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
    uv.setXY(i, (position.getX(i) + 1.5) / 3, (position.getY(i) + 3.2) / 6.4);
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

function roundedFallback() {
  return roundedShape(2.8, 6.24, 0.35);
}

export function createCalculatorMeshes(
  scene: THREE.Scene,
  model: THREE.Group,
  renderer: THREE.WebGLRenderer,
  host: HTMLElement,
  props: CalculatorProps,
  textureId: string,
  onReady: () => void,
) {
  const { family, highlighted = [] } = props;
  const definition = calculatorModels[family];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const source = calculatorArtwork(props, `texture${textureId}`);
  const paths = new SVGLoader()
    .parse(source)
    .paths.map((path) => ({ path, node: path.userData!.node as Element }));
  const outlinePath = paths.find(
    ({ node }) => node.getAttribute("data-case") === "outline",
  );
  const outline = outlinePath
    ? instrumentShape(outlinePath.path.toShapes()[0])
    : roundedFallback();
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
            ? definition.keys.navigationDepth
            : definition.keys.depth,
        color:
          key && highlighted.includes(key)
            ? "#f2c14b"
            : fill.startsWith("url")
              ? definition.keys.gradientColor
              : fill,
      }));
    });

  const image = new Image();
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    image.onload = null;
    image.onerror = null;
    image.removeAttribute("src");
    geometries.forEach((item) => item.dispose());
    materials.forEach((item) => item.dispose());
    textures.forEach((item) => item.dispose());
  };

  image.onload = () => {
    if (disposed) return;
    const canvas = document.createElement("canvas");
    canvas.width =
      props.view === "screen" ? 1200 : host.clientWidth < 500 ? 600 : 900;
    canvas.height = (canvas.width * 640) / 300;
    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    textures.push(texture);
    const faceMaterial = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      toneMapped: false,
    });
    materials.push(faceMaterial);

    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: definition.body.color,
      roughness: 0.4,
      metalness: 0.15,
    });
    materials.push(bodyMaterial);
    const bodyGeometry = new THREE.ExtrudeGeometry(outline, {
      depth: definition.body.depth,
      bevelEnabled: true,
      bevelSize: definition.body.bevel,
      bevelThickness: definition.body.bevel,
      bevelSegments: 4,
      curveSegments: 16,
    });
    geometries.push(bodyGeometry);
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.z = -definition.body.depth;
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
    const gradient = shadowContext.createRadialGradient(64, 64, 4, 64, 64, 64);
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
    onReady();
  };
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;

  return dispose;
}
