'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { layoutPieces, readOutfit, outfitPieces } = require('../lib/outfits');

test('outfits retain selection order with more than six pieces, including repeated wardrobe items', () => {
  const date = '2026-12-23';
  const pieces = Array.from({ length: 8 }, (_, index) => ({
    id: 'piece-' + index, itemId: 'top', colourId: 'blue'
  }));
  assert.deepEqual(readOutfit(date, { title: 'Layers', pieces }, date).pieces, pieces);
  const resolved = outfitPieces(pieces, [{ id: 'top', name: 'Top', colours: [{ id: 'blue', name: 'Blue', images: [42] }] }]);
  assert.equal(resolved.pieces.length, 8);
  assert.equal(resolved.pieces[7].image, 42);
  assert.deepEqual(resolved.pieces.map(piece => piece.id), pieces.map(piece => piece.id));
  for (const invalid of [[pieces[0], pieces[0]], [{ ...pieces[0], itemId: '' }], [{ ...pieces[0], colourId: null }]]) {
    assert.ok(readOutfit(date, { title: 'Layers', pieces: invalid }, date).error);
  }
});

test('legacy outfits load in preview order and retain saved pieces after catalogue removal', () => {
  const bra = { itemId: 'original-bra', colourId: '', name: 'Bra', image: 2 };
  const top = { itemId: 'original-top', colourId: '', name: 'Top', image: 3 };
  const previous = { bra, top };
  const layout = layoutPieces(previous);
  assert.deepEqual(layout.map(piece => piece.id), ['bra', 'top']);
  const retained = { id: 'bra', itemId: bra.itemId, colourId: '' };
  assert.deepEqual(outfitPieces([retained], [], previous).pieces, [{ ...bra, ...retained, colourName: undefined }]);
});
