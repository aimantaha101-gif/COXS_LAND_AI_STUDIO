import assert from "node:assert/strict";
import { test } from "node:test";
import { buildDetailedShrubGeometry } from "../src/engine/render/realisticVegetation.ts";

test("all four shrub variants produce finite, non-empty 3D leaf geometry", () => {
  for (let variant = 0; variant < 4; variant++) {
    const geometry = buildDetailedShrubGeometry(variant);
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    assert.ok(box, `variant ${variant} should have a bounding box`);
    assert.ok(geometry.attributes.position.count > 500, `variant ${variant} should contain detailed geometry`);
    assert.ok(geometry.attributes.color, `variant ${variant} should carry natural foliage/wood colors`);
    assert.ok(Number.isFinite(box.min.x) && Number.isFinite(box.max.x));
    assert.ok(Number.isFinite(box.min.y) && Number.isFinite(box.max.y));
    assert.ok(Number.isFinite(box.min.z) && Number.isFinite(box.max.z));
    assert.ok(box.max.y - box.min.y > 0.45, `variant ${variant} should have believable shrub height`);
    assert.ok(box.max.x - box.min.x > 0.45, `variant ${variant} should have a readable canopy width`);
    geometry.dispose();
  }
});

test("shrub variants have distinct silhouettes rather than duplicated generic blobs", () => {
  const signatures: string[] = [];
  for (let variant = 0; variant < 4; variant++) {
    const geometry = buildDetailedShrubGeometry(variant);
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    signatures.push([
      geometry.attributes.position.count,
      (box.max.x - box.min.x).toFixed(2),
      (box.max.y - box.min.y).toFixed(2),
      (box.max.z - box.min.z).toFixed(2),
    ].join(":"));
    geometry.dispose();
  }
  assert.equal(new Set(signatures).size, 4, "each shrub form must have a distinct geometry signature");
});
