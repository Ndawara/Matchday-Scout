"use strict";

const OBJECT_ID = /^[a-f\d]{24}$/i;
const API_ID = /^\d{1,12}$/;

const isObjectId = (value) => typeof value === "string" && OBJECT_ID.test(value);
const isApiId = (value) => typeof value === "string" && API_ID.test(value);

function oneOf(value, allowed, fallback) {
    return typeof value === "string" && allowed.includes(value) ? value : fallback;
}

function cleanText(value, maxLength) {
    return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

module.exports = { isObjectId, isApiId, oneOf, cleanText };
