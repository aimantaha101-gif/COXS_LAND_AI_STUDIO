import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildDetailedBanyanTree, buildDetailedBambooTree, buildDetailedCanopyTree } from '../src/engine/render/treeDetailModels.ts';
import { IslandWorld, getTreePopulationBreakdown } from '../src/systems/world/islandWorld.ts';

test('banyan and bamboo use detailed branch-and-leaf geometry rather than blob canopies', () => {
  const banyan = buildDetailedBanyanTree();
  const bamboo = buildDetailedBambooTree();
  try {
    assert.ok(banyan.trunkGeo.attributes.position.count > 900, 'banyan needs a substantial trunk, branch and aerial-root structure');
    assert.ok(banyan.canopyGeo.attributes.position.count > 2500, 'banyan canopy must contain many individually shaped leaves');
    assert.ok(bamboo.culmGeo.attributes.position.count > 1200, 'bamboo must have multiple segmented culms and branches');
    assert.ok(bamboo.leafGeo.attributes.position.count > 900, 'bamboo must have detailed narrow leaf sprays');
    assert.ok(banyan.canopyGeo.attributes.color, 'banyan leaves need vertex color variation');
    assert.ok(bamboo.leafGeo.attributes.color, 'bamboo leaves need vertex color variation');
  } finally {
    banyan.trunkGeo.dispose();
    banyan.canopyGeo.dispose();
    bamboo.culmGeo.dispose();
    bamboo.leafGeo.dispose();
  }
});

test('Rain Tree, Koroi and Arjun each have independent detailed branch-and-leaf geometry', () => {
  for (const kind of ['rainTree', 'koroi', 'arjun'] as const) {
    const tree = buildDetailedCanopyTree(kind);
    try {
      assert.ok(tree.trunkGeo.attributes.position.count > 500, `${kind} needs a visible branching trunk structure`);
      assert.ok(tree.leafGeo.attributes.position.count > 1200, `${kind} needs individually shaped foliage`);
      assert.ok(tree.leafGeo.attributes.color, `${kind} foliage needs natural vertex-color variation`);
    } finally {
      tree.trunkGeo.dispose();
      tree.leafGeo.dispose();
    }
  }
});

test('tree population breakdown counts every generated tree group exactly once', () => {
  const world = new IslandWorld('coxs-land');
  const counts = getTreePopulationBreakdown(world.props);
  assert.equal(counts.total, counts.palms + counts.casuarinas + counts.broadleaf + counts.banyans + counts.bamboo + counts.keya);
  assert.ok(counts.palms > 0 && counts.casuarinas > 0 && counts.broadleaf > 0);
  assert.ok(counts.banyans > 0 && counts.bamboo > 0 && counts.keya > 0);\n  assert.equal(counts.broadleaf, counts.mango + counts.jackfruit + counts.rainTree + counts.koroi + counts.arjun);
  console.log('TREE_POPULATION_COUNTS', JSON.stringify(counts));
});
