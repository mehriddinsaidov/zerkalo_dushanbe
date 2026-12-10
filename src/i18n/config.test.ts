import { test } from "node:test";
import assert from "node:assert/strict";
import { hasLocale, localeFromAcceptLanguage, localizePath, stripLocale } from "./config.ts";

test("hasLocale accepts only tg, ru, en", () => {
  assert.ok(hasLocale("tg") && hasLocale("ru") && hasLocale("en"));
  assert.ok(!hasLocale("tj") && !hasLocale("") && !hasLocale("admin"));
});

test("localeFromAcceptLanguage picks the best supported language", () => {
  assert.equal(localeFromAcceptLanguage("ru-RU,ru;q=0.9,en;q=0.8"), "ru");
  assert.equal(localeFromAcceptLanguage("de,en;q=0.5,ru;q=0.7"), "ru");
  assert.equal(localeFromAcceptLanguage("tg-TJ"), "tg");
  assert.equal(localeFromAcceptLanguage("tj"), "tg");
  assert.equal(localeFromAcceptLanguage("ru;q=0,en"), "en");
  assert.equal(localeFromAcceptLanguage("de,fr"), null);
  assert.equal(localeFromAcceptLanguage(null), null);
});

test("stripLocale and localizePath are inverse", () => {
  assert.equal(stripLocale("/ru/works"), "/works");
  assert.equal(stripLocale("/en"), "/");
  assert.equal(stripLocale("/works"), "/works");
  assert.equal(localizePath("tg", "/"), "/tg");
  assert.equal(localizePath("en", "/mirrors"), "/en/mirrors");
});
