// Prints each GLB's node tree with mesh bounds so we can find animatable parts.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { getBounds } from "@gltf-transform/functions";
import fs from "node:fs";
import path from "node:path";

const dir = process.argv[2];
const only = process.argv[3]?.split(",");
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".glb"))) {
  const code = path.basename(f, ".glb");
  if (only && !only.includes(code)) continue;
  const doc = await io.read(path.join(dir, f));
  const root = doc.getRoot();
  const scene = root.getDefaultScene() || root.listScenes()[0];
  const b = getBounds(scene);
  const size = b.max.map((v, i) => +(v - b.min[i]).toFixed(2));
  const tris = root.listMeshes().reduce((a, m) => a + m.listPrimitives().reduce((s, p) => s + (p.getIndices()?.getCount() ?? p.getAttribute("POSITION").getCount()) / 3, 0), 0);
  console.log(`\n=== ${code}  size=${size}  nodes=${root.listNodes().length} meshes=${root.listMeshes().length} tris=${Math.round(tris)} anims=${root.listAnimations().length} tex=${root.listTextures().length}`);
  let printed = 0;
  const walk = (n, d) => {
    if (printed > 60) return;
    const m = n.getMesh();
    let extra = "";
    if (m) {
      const nb = getBounds(n);
      extra = ` [mesh] ${nb.max.map((v, i) => +(v - nb.min[i]).toFixed(1))}`;
    }
    if (d < 7) {
      console.log(`${"  ".repeat(d)}${n.getName() || "(unnamed)"}${extra} ch=${n.listChildren().length}`);
      printed++;
    }
    n.listChildren().forEach((c) => walk(c, d + 1));
  };
  scene.listChildren().forEach((n) => walk(n, 0));
}
