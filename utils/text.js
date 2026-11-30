"use strict";

/**Lower-case strip accents and punctuation*/
function normalizeText(value) {
    if (!value) return "";
    return String(value)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s]/g, "")
        .trim();
}

function toBigrams(text) {
    const set = new Set();
    for (let i = 0; i < text.length - 1; i++) set.add(text.slice(i, i + 2));
    return set;
}

/** Similarity between two names */
function getSimilarity(query, target) {
    const q = normalizeText(query);
    const t = normalizeText(target);
    if (!q || !t) return 0;
    if (q === t) return 1;
    if (t.includes(q)) return 0.92;
    if (q.length < 2 || t.length < 2) return 0;

    const qGrams = toBigrams(q);
    const tGrams = toBigrams(t);
    let shared = 0;
    for (const gram of qGrams) if (tGrams.has(gram)) shared++;
    return (2 * shared) / (qGrams.size + tGrams.size);
}

function toEventSlug(name) {
    return String(name).trim().replace(/\s+/g, "_");
}

function initials(name) {
    return String(name || "?")
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase();
}

module.exports = { normalizeText, getSimilarity, toEventSlug, initials };
