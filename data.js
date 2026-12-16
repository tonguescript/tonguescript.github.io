/* Single source of truth for the game data. Loaded by the browser as a
   plain script and read by scripts/build.mjs (which evaluates this file). */
var BASE_URL = "https://tonguescript.github.io/";
var SITE_NAME = "Tonguescript";
var TAGLINE = "What programming language is your language?";
var LANG_DATA = [
  { g: "Languages", items: [
    ["German", "Rust", "The compiler yells at you nonstop, but once it compiles, it's perfect", "rs", ["let beer = Maß::new(1);", "// borrow checker: nein"]],
    ["Italian", "JavaScript", "Expressive, full of exceptions, works even when it shouldn't", "js", ["let n = \"1\" + 1; // \"11\"", "console.log(n - 1); // 10"]],
    ["English", "Java", "Write once, run anywhere: everyone speaks it, nobody spells it right", "java", ["// though, through, tough", "// all compile differently"]],
    ["Dutch", "Python", "Invented by a Dutchman. Looks easy until you misplace a space", "py", ["if wrong_space:", "  raise IndentationError"]],
    ["French", "Ruby", "Elegant, lovely to read, a bit snobbish", "rb", ["3.times { puts \"Oh là là\" }", "puts \"Non.\" unless snob?"]],
    ["Japanese", "C++", "Three alphabets, three paradigms, politeness levels like private/protected", "cpp", ["class Keigo : Polite {", "private: bool tameguchi;", "};"]],
    ["Russian", "C", "No articles, no frills, you manage your own memory", "c", ["char *slovo = malloc(5);", "/* free() is on you */"]],
    ["Chinese", "APL", "One symbol for an entire concept", "apl", ["+/⍳100", "⍝ the sum, in 6 characters"]],
    ["Finnish", "Lisp", "15 grammatical cases, endless parentheses", "lisp", ["(defun cases () 15)", "(print (cases (cases)))"]],
    ["Latin", "COBOL", "A dead language that still runs the banks", "cob", ["DISPLAY \"HELLO, BANK\".", "STOP RUN."]],
    ["Esperanto", "Haskell", "Designed to be perfect, spoken by about twelve people", "hs", ["speakers :: Int", "speakers = 12"]],
    ["Spanish", "Go", "Direct, fast, half the world speaks it", "go", ["go hablar()", "go hablarMasRapido()"]],
    ["Portuguese", "Lua", "Lua really was born in Brazil", "lua", ["print(\"Olá, world\")", "-- PUC-Rio, 1993"]],
    ["Korean", "Kotlin", "An alphabet designed to be logical, like Kotlin was designed to fix Java", "kt", ["val hangul = \"logical\"", "// less boilerplate than Java"]],
    ["Turkish", "Elixir", "Suffix after suffix, like a |> pipe", "ex", ["\"ev\" |> ler |> im |> den"]],
    ["Arabic", "Forth", "Reads backwards, with iron logic", "fs", [": RIGHT-TO-LEFT ( -- ) ;", "1 2 + .  \\ 3, backwards"]],
    ["Swedish", "Erlang", "Created by Ericsson, a Swedish company", "erl", ["-module(ericsson).", "fika() -> ok."]],
    ["Danish", "PHP", "Invented by a Dane, and nobody admits to using it", "php", ["<?php", "echo \"me? never used PHP\";"]],
    ["Hungarian", "C#", "Microsoft's \"Hungarian notation\" is named after it", "cs", ["string szName = \"Mario\";", "int iAge = 42;"]],
    ["Polish", "Scala", "Powerful, but the grammar wears you out", "scala", ["val grammar: Complex =", "  implicit exhaustion"]],
    ["Greek", "R", "Greek letters everywhere, only statisticians get it", "R", ["alpha <- 0.05", "summary(beta) # p < α"]]
  ]},
  { g: "Bonus", items: [
    ["Klingon", "Brainfuck", "Eight symbols, zero mercy. Qapla'!", "bf", ["++++++++[>++++<-]>.", "# Qapla'"]],
    ["My language isn't here", "HTML", "Not really a programming language, but we tried", "html", ["<language>mine</language>"], true]
  ]}
];

function slugify(s) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

var ENTRIES = [], ENTRY_BY_SLUG = {};
LANG_DATA.forEach(function (grp) {
  grp.items.forEach(function (it) {
    var e = { group: grp.g, human: it[0], lang: it[1], joke: it[2], ext: it[3], code: it[4], fallback: !!it[5], slug: slugify(it[0]) };
    ENTRIES.push(e); ENTRY_BY_SLUG[e.slug] = e;
  });
});

// ---- shared helpers (browser and build) ----
var CODE_KW = /\b(let|const|val|if|raise|puts|unless|class|public|private|go|def|defun|print|echo|DISPLAY|STOP|RUN|summary|module|string|int|implicit|times)\b/g;
function escHtml(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
// the code sample as HTML (line numbers + keyword highlight); same output in the page, the prerendered pages and the share image
function codeHtml(e) {
  return e.code.map(function (l, i) {
    return '<span class="ln">' + (i + 1) + '</span>' + escHtml(l).replace(CODE_KW, '<span class="kw">$1</span>');
  }).join("\n");
}
function fileName(e) { return e.slug.replace(/-/g, "_").slice(0, 18) + "." + e.ext; }
// the sentence under which a result is announced (page <h1>, screen readers)
function entryHeading(e) { return e.fallback ? "Your language compiles to " + e.lang : e.human + " compiles to " + e.lang; }
// name of the share image of an entry (the fallback uses the generic card)
function shareSlug(e) { return e.fallback ? "default" : e.slug; }
