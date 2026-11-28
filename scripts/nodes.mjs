// Lists the direct children of a model's main group with world-space bounds (min/max).
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { getBounds } from "@gltf-transform/functions";
import { MeshoptDecoder } from "meshoptimizer";

const [file, depthArg] = process.argv.slice(2);
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder });
const doc = await io.read(file);
const scene = doc.getRoot().getDefaultScene() || doc.getRoot().listScenes()[0];
const sb = getBounds(scene);
console.log("scene min", sb.min.map((v) => +v.toFixed(2)), "max", sb.max.map((v) => +v.toFixed(2)));
const depth = +(depthArg || 4);
const f = (a) => a.map((v) => +v.toFixed(2));
const walk = (n, d) => {
  const kids = n.listChildren();
  if (d >= depth || (kids.length === 0 && !n.getMesh())) {
    const b = getBounds(n);
    if (isFinite(b.min[0])) console.log("  ".repeat(d) + (n.getName() || "?"), "min", f(b.min), "max", f(b.max), kids.length ? `(+${kids.length})` : "");
    return;
  }
  if (kids.length === 1 && !n.getMesh()) return walk(kids[0], d);
  console.log("  ".repeat(d) + (n.getName() || "?") + ` [${kids.length}]`);
  kids.forEach((c) => walk(c, d + 1));
};
scene.listChildren().forEach((n) => walk(n, 0));
