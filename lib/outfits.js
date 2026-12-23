'use strict';
const { validDate } = require('../public/diary-utils');

const legacySlots = ['bra', 'top', 'panty', 'bottom', 'layering', 'footwear'];

function layoutPieces(pieces) {
  if (Array.isArray(pieces)) return pieces;
  return legacySlots.flatMap(slot => {
    const piece = pieces?.[slot];
    return piece ? [{ ...piece, id: slot }] : [];
  });
}

function readOutfit(date, body, today) {
  if (!validDate(date) || date < '0001-01-01' || date > today) return { error: 'Choose today or an earlier date.' };
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const notes = typeof body?.notes === 'string' ? body.notes.trim() : '';
  if (!title || title.length > 100) return { error: 'Enter a title of up to 100 characters.' };
  if (notes.length > 2000 || (body.notes !== undefined && typeof body.notes !== 'string')) return { error: 'Enter notes of up to 2000 characters.' };
  if (!Array.isArray(body.pieces) || !body.pieces.length) return { error: 'Add at least one wardrobe item.' };
  const pieces = [];
  const ids = new Set();
  for (const piece of body.pieces) {
    if (!piece) return { error: 'Choose valid wardrobe pieces.' };
    const { id, itemId, colourId } = piece;
    if (typeof id !== 'string' || !/^[a-z0-9-]{1,80}$/.test(id) || ids.has(id) ||
        typeof itemId !== 'string' || !itemId || itemId.length > 120 ||
        typeof colourId !== 'string' || colourId.length > 80) {
      return { error: 'Choose valid wardrobe pieces.' };
    }
    ids.add(id);
    pieces.push({ id, itemId, colourId });
  }
  return { title, notes, pieces };
}

function outfitPieces(selections, items, previous) {
  const pieces = [];
  const snapshots = new Map(layoutPieces(previous).map(piece => [piece.id, piece]));
  const catalogue = new Map(items.map(item => [item.id, item]));
  for (const selection of selections) {
    const { id, itemId, colourId } = selection;
    const saved = snapshots.get(id);
    if (saved?.itemId === itemId && saved.colourId === colourId) {
      pieces.push({ ...selection, name: saved.name, colourName: saved.colourName, image: saved.image });
      continue;
    }
    const item = catalogue.get(itemId);
    if (!item) return { error: 'A selected item has been removed from the wardrobe.' };
    const colour = item.colours.find(option => option.id === colourId);
    if (item.colours.length ? !colour : colourId) return { error: 'A selected colour is no longer available.' };
    pieces.push({
      ...selection, name: item.name, colourName: colour?.name || '',
      image: (colour ? colour.images[0] : item.cover) || null
    });
  }
  return { pieces };
}

module.exports = { layoutPieces, readOutfit, outfitPieces };
