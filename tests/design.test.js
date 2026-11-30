"use strict";

/**
 * Guards against the visual and wording habits that make a site look machine-generated.
 * Each check maps to an item of the checklist the project follows.
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

const templates = walk("views").map((file) => ({ file, text: read(file) }));
const css = read("public/css/style.css");
const copy = [...templates, { file: "README.md", text: read("README.md") }];

const forbidTemplates = (name, pattern) => test(name, () => {
    for (const { file, text } of templates) assert.ok(!pattern.test(text), `${file} matches ${pattern}`);
});
const forbidCss = (name, pattern) => test(name, () => assert.ok(!pattern.test(css), `style.css matches ${pattern}`));

forbidTemplates("1. no arrows", /[→←↗↘➜➔»«]|&[lr]arr;|&raquo;|&laquo;/);
forbidTemplates("2. no dot separators", /[•·●]|&middot;|&bull;/);
forbidCss("2. no dotted background patterns", /radial-gradient|dotted/);
forbidCss("4. no cream backgrounds", /#(fdf6e3|faf7f0|fffaf0|f5f0e6|faf3e8)|cream|beige/i);
forbidTemplates("6. no sparkles", /[✨⭐★☆⚡🔥🚀]/u);
test("8/16. banned words in copy", () => {
    for (const { file, text } of copy) {
        assert.ok(!/\b(simple|simply|real|really|genuine|authentic)\b/i.test(text), `${file} uses a banned word`);
    }
});
forbidTemplates("9. no numbered section titles", /<h[12][^>]*>\s*\d+\.\s/);
forbidTemplates("10. no status dots", /status-dot|live-dot|pulse/i);
forbidCss("10. no green status dot", /status-dot|live-dot|border-radius:\s*50%/);
forbidCss("11. no blur or glow", /blur\(|box-shadow|drop-shadow|text-shadow/);
forbidCss("12. no display serif", /Instrument|Playfair|Fraunces|DM Serif|Georgia|(?<!sans-)serif/);
forbidCss("13. no left accent borders", /border-left\s*:/);
forbidCss("15. no pill badges", /border-radius:\s*(999|9999)px|border-radius:\s*100px/);
forbidCss("19. no scroll reveal", /@keyframes|animation\s*:|IntersectionObserver/);
forbidCss("20. no pixel effects", /pixelated|image-rendering|Press Start|VT323/i);
forbidCss("gradients are not used", /gradient\(/);

test("5. no italic emphasis in headings", () => {
    for (const { file, text } of templates) assert.ok(!/<h[1-3][^>]*>[^<]*<(em|i)>/.test(text), file);
    assert.ok(!/font-style:\s*italic/.test(css));
});

test("3. no eyebrow labels above headings", () => {
    for (const { file, text } of templates) assert.ok(!/class="(eyebrow|kicker|overline|overtitle)"/.test(text), file);
    assert.ok(!/text-transform:\s*uppercase/.test(css));
});

test("18. no two-word sentences in visible copy", () => {
    const sentences = /(?:^|>)\s*([A-Z][a-z]+(?: [a-z]+)?)\.\s*(?=<|$)/gm;
    for (const { file, text } of templates) {
        const stripped = text.replace(/<%[\s\S]*?%>/g, "");
        for (const match of stripped.matchAll(sentences)) {
            assert.ok(match[1].split(" ").length > 2, `${file}: "${match[0].trim()}"`);
        }
    }
});

test("no third-party requests (fonts and scripts are local)", () => {
    for (const { file, text } of templates) assert.ok(!/https?:\/\/(?!www\.thesportsdb\.com)/.test(text), file);
    assert.ok(!/https?:\/\//.test(css));
});
