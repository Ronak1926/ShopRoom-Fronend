import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { collectFontNeeds, fontStackFor, knownFamily, nearestWeight } from "./fonts.ts";
import type { CompositionNode, NotificationDesign } from "../../features/notifications/types.ts";

const frame = { x: 0, y: 0, width: 10, height: 10 };
const text = (id: string, content: string, style: CompositionNode["style"] = {}, children?: CompositionNode[]): CompositionNode => ({
  id,
  type: "TEXT",
  frame,
  content: { text: content },
  style,
  ...(children ? { children } : {}),
});
const design = (...elements: CompositionNode[]): NotificationDesign => ({
  schemaVersion: 1,
  id: "d",
  name: "d",
  category: "OFFER",
  status: "ACTIVE",
  canvas: { width: 400, height: 200, background: { type: "SOLID", color: "#fff" } },
  elements,
  metadata: { createdAt: "", updatedAt: "", source: "CUSTOM" },
});

describe("knownFamily and fontStackFor", () => {
  it("keeps the families the studio offers and falls back to the app font for anything else", () => {
    assert.equal(knownFamily("Poppins"), "Poppins");
    assert.equal(knownFamily("Comic Sans"), "Manrope");
    assert.equal(knownFamily(undefined), "Manrope");
    assert.equal(knownFamily("constructor"), "Manrope");
    assert.equal(knownFamily("__proto__"), "Manrope");
  });

  it("lists the Latin file first, then the extended one", () => {
    assert.equal(fontStackFor("Poppins"), "Poppins, Poppins Ext");
    assert.equal(fontStackFor("nonsense"), "Manrope, Manrope Ext");
  });
});

describe("nearestWeight", () => {
  it("returns a weight the family ships", () => {
    assert.equal(nearestWeight("Poppins", 600), 600);
    assert.equal(nearestWeight("Manrope", 900), 800);
    assert.equal(nearestWeight("Manrope", 100), 200);
    assert.equal(nearestWeight("Roboto", 600), 700, "a tie between 500 and 700 goes to the heavier");
    assert.equal(nearestWeight("Lato", 500), 400);
  });
});

describe("collectFontNeeds", () => {
  const ctx = { shop: { name: "Ethnic Weaves" }, customer: { name: "there" } };

  it("always includes the app font and lists each face once", () => {
    const needs = collectFontNeeds(
      design(text("a", "One", { fontFamily: "Poppins", fontWeight: 700 }), text("b", "Two", { fontFamily: "Poppins", fontWeight: 700 })),
      ctx,
    );
    assert.deepEqual(
      needs.map((n) => `${n.family}@${n.weight}`).sort(),
      ["Manrope@400", "Poppins@700"],
    );
  });

  it("looks inside groups, and defaults an unstyled text to the app font at regular weight", () => {
    const needs = collectFontNeeds(design(text("g", "", {}, [text("inner", "Hello", { fontFamily: "Montserrat", fontWeight: 900 }), text("plain", "Plain")])), ctx);
    const keys = needs.map((n) => `${n.family}@${n.weight}`);
    assert.ok(keys.includes("Montserrat@900"));
    assert.ok(keys.includes("Manrope@400"));
  });

  it("asks for the extended file only when the text has a character the Latin file lacks", () => {
    const needs = collectFontNeeds(
      design(text("price", "Only ₹1,299", { fontFamily: "Poppins", fontWeight: 700 }), text("plain", "Only 1,299 – today", { fontFamily: "Poppins", fontWeight: 600 })),
      ctx,
    );
    assert.equal(needs.find((n) => n.weight === 700)?.extended, true);
    assert.equal(needs.find((n) => n.weight === 600)?.extended, false, "an en dash is in the Latin file");
  });

  it("reads text after the shop's name is filled in", () => {
    const needs = collectFontNeeds(design(text("t", "Welcome to {{shop.name}}", { fontFamily: "Lato", fontWeight: 700 })), { shop: { name: "Ŝhop" }, customer: {} });
    assert.equal(needs.find((n) => n.family === "Lato")?.extended, true);
  });

  it("falls back to the app font for a family the studio does not offer", () => {
    const needs = collectFontNeeds(design(text("t", "Hi", { fontFamily: "Wingdings", fontWeight: 700 })), ctx);
    assert.ok(needs.some((n) => n.family === "Manrope" && n.weight === 700));
    assert.ok(!needs.some((n) => n.family === "Wingdings"));
  });
});
