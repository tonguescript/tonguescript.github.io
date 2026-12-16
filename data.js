/* Single source of truth for the game data. Loaded by the browser as a
   plain script and read by scripts/build.mjs (which evaluates this file). */
var BASE_URL = "https://tonguescript.github.io/";
var SITE_NAME = "Tonguescript";
var TAGLINE = "What programming language is your language?";
var LANG_DATA = [
  { g: "Languages", items: [
    ["Afrikaans","Mojo","Grew out of Dutch and dropped most verb conjugations. Mojo grew out of Python","mojo",["fn main():","  print(\"Goeie môre\")"]],
    ["Albanian","F#","36 letters, nine of them two characters long: sh, xh, dh. F# has |>, ->, <-","fs",["\"përshëndetje\"","|> printfn \"%s\""]],
    ["Amharic","Raku","A script with over 200 characters. Raku happily takes Unicode operators","raku",["say 3 ∈ (1,2,3); # True","say «ሰላም»;"]],
    ["Arabic","Forth","Reads backwards, with iron logic","fs",[": RIGHT-TO-LEFT ( -- ) ;","1 2 + .  \\ 3, backwards"]],
    ["Armenian","TeX","One man designed the alphabet in 405 AD and it's still in use. Hi, Knuth","tex",["\\def\\barev{Բարեւ}","\\barev \\bye"]],
    ["Basque","Prolog","Related to no other known language. Prolog looks like nothing else either","pl",["euskara(isolate).","relative(euskara, _) :- fail."]],
    ["Bengali","Groovy","One word for 'he' and 'she': সে. Groovy closures just say 'it'","groovy",["names.each { println it }","// সে: he, she, all fine"]],
    ["Bulgarian","BCPL","The Cyrillic script was born here, then spread. BCPL begat B, and B begat C","b",["GET \"LIBHDR\"","LET START() BE WRITES(\"Zdr\")"]],
    ["Burmese","Processing","Letters made almost entirely of circles. Processing calls that ellipse()","pde",["ellipse(50, 50, 40, 40);","// half the alphabet"]],
    ["Cantonese","J","Same characters as Mandarin, different sounds and six to nine tones. J is APL in ASCII","ijs",["+/ i. 101","NB. sum to 100, in ASCII"]],
    ["Catalan","Crystal","Somewhere between Spanish and French: Ruby's syntax, Go-style concurrency","cr",["spawn { puts \"Bon dia\" }","Fiber.yield"]],
    ["Chinese","APL","One symbol for an entire concept","apl",["+/⍳100","⍝ the sum, in 6 characters"]],
    ["Croatian","Ada","The cravat is named after Croats. Ada is the language that wears a tie","adb",["procedure Kravata is","begin null; end Kravata;"]],
    ["Czech","C","'Strč prst skrz krk': a whole sentence with no vowels. Close to strcpy","c",["strcpy(prst, krk);","/* no vowels needed */"]],
    ["Danish","PHP","Invented by a Dane, and nobody admits to using it","php",["<?php","echo \"me? never used PHP\";"]],
    ["Dutch","Python","Invented by a Dutchman. Looks easy until you misplace a space","py",["if wrong_space:","  raise IndentationError"]],
    ["English","AppleScript","Reads like plain English, which is exactly why it's so hard to write","applescript",["tell application \"Finder\"", "  say \"though, through\"", "end tell"]],
    ["Esperanto","Haskell","Designed to be perfect, spoken by about twelve people","hs",["speakers :: Int","speakers = 12"]],
    ["Estonian","Delphi","Skype was built by Estonian engineers. Its first Windows client: Delphi","pas",["procedure Tere;","begin Write('Tere') end;"]],
    ["Filipino","JSX","Switches to English mid-sentence and back, like HTML inside JavaScript","jsx",["const msg = <p>Ang ganda,","  so nice talaga</p>;"]],
    ["Finnish","Lisp","15 grammatical cases, endless parentheses","lisp",["(defun cases () 15)","(print (cases (cases)))"]],
    ["French","Ruby","Elegant, lovely to read, a bit snobbish","rb",["3.times { puts \"Oh là là\" }","puts \"Non.\" unless snob?"]],
    ["Georgian","Nim","Its alphabet has no capital letters. Nim barely cares about case either","nim",["let gamarjoba = \"hi\"","echo gaMarJoba # same var"]],
    ["German","Rust","The compiler yells at you nonstop, but once it compiles, it's perfect","rs",["let beer = Maß::new(1);","// borrow checker: nein"]],
    ["Greek","MATLAB","In Greek, ';' is a question mark. In MATLAB, it means: don't answer","m",["ti = 'what';  % silent", "ti            % prints it"]],
    ["Gujarati","CoffeeScript","Hindi's script minus the top line. CoffeeScript: JavaScript minus the braces","coffee",["greet = -> \"Kem cho?\"", "# no braces, no top line"]],
    ["Hausa","Haxe","Written in two scripts, Latin and Ajami. Haxe compiles to even more","hx",["class Main {","  // js, cpp, python...","}"]],
    ["Hebrew","Assembly","Usually written without vowels. Assembly agrees: MOV, JMP, CMP","asm",["MOV AX, SHLM","JMP SMCH ; vowels optional"]],
    ["Hindi","TypeScript","Every word hangs from one line on top, like types over JavaScript","ts",["const shirorekha: Line =","  topBar(\"हिन्दी\");"]],
    ["Hungarian","C#","Microsoft's \"Hungarian notation\" is named after it","cs",["string szName = \"Mario\";","int iAge = 42;"]],
    ["Icelandic","Zig","Coins its own words instead of borrowing: computer is tölva. Zig approves","zig",["// no borrowed words","const tölva = \"computer\";"]],
    ["Indonesian","Gleam","No tenses, no gender, no plural endings. Gleam: no nulls, no exceptions","gleam",["pub fn main() {", "  io.println(\"Apa kabar?\")", "}"]],
    ["Irish","Tcl","No words for 'yes' or 'no': you repeat the verb. Tcl has no booleans either","tcl",["set bhfuil \"tá\"","# everything is a string"]],
    ["Italian","JavaScript","Expressive, full of exceptions, works even when it shouldn't","js",["let n = \"1\" + 1; // \"11\"","console.log(n - 1); // 10"]],
    ["Japanese","C++","Three alphabets, three paradigms, politeness levels like private/protected","cpp",["class Keigo : Polite {","private: bool tameguchi;","};"]],
    ["Javanese","Java","The island gave its name to the coffee, and the coffee to the language","java",["class Kopi extends Java {","  // brewed on the island","}"]],
    ["Kannada","PureScript","Its script is a close cousin of Telugu's. Elm, meet PureScript","purs",["main = log \"ನಮಸ್ಕಾರ\"","-- Elm's cousin"]],
    ["Korean","Kotlin","An alphabet designed to be logical, like Kotlin was designed to fix Java","kt",["val hangul = \"logical\"","// less boilerplate than Java"]],
    ["Latin","COBOL","A dead language that still runs the banks","cob",["DISPLAY \"HELLO, BANK\".","STOP RUN."]],
    ["Latvian","BASIC","Foreign names get a Latvian ending: Šekspīrs. BASIC strings get a $","bas",["10 NAME$ = \"ŠEKSPĪRS\"","20 PRINT NAME$"]],
    ["Lithuanian","PL/I","Kept old Indo-European forms most languages dropped. PL/I also kept everything","pli",["LABAS: PROC OPTIONS(MAIN);","  PUT LIST('Labas');","END;"]],
    ["Malagasy","Emacs Lisp","One of the few verb-first languages: verb, object, subject. Emacs Lisp too","el",["(manasa lovia Rabe)",";; verb object subject"]],
    ["Malay","GDScript","Close to Indonesian, with its own spelling. GDScript, to Indonesian's Python","gd",["func _ready():","  print(\"Apa khabar?\")"]],
    ["Maltese","Julia","Semitic grammar, Latin letters, Italian and English words. Julia mixes too","jl",["bonġu = \"good morning\"","println(bonġu) # Italian"]],
    ["Marathi","SQL","Three genders, where Hindi has two. SQL also insists on a third: NULL","sql",["SELECT gender FROM words;","-- m, f, NULL"]],
    ["Mongolian","Befunge","Traditional script runs top to bottom. Befunge code runs in any direction","bf93",["v  top to bottom","> \"Sain\" ,,,, @"]],
    ["Nepali","AssemblyScript","Same script as Hindi, its own language. TypeScript's syntax, its own target","ts",["export function hi(): i32","{ return 1; } // to Wasm"]],
    ["Norwegian","Simula","Simula, the first object-oriented language, was born in Oslo","sim",["Class Fjord;","Begin OutText(\"Hei\") End;"]],
    ["Persian","Pascal","'Algorithm' comes from al-Khwarizmi, a Persian scholar. Pascal says thanks","pas",["program Algorithm;","begin writeln('Salam') end."]],
    ["Polish","Scala","Powerful, but the grammar wears you out","scala",["val grammar: Complex =","  implicit exhaustion"]],
    ["Portuguese","Lua","Lua really was born in Brazil","lua",["print(\"Olá, world\")","-- PUC-Rio, 1993"]],
    ["Punjabi","Sonic Pi","A tonal Indo-European language, which is rare. Pitch is part of the syntax","rb",["play :C4 # tone matters","sample :tabla_na"]],
    ["Romanian","OCaml","Puts the article after the noun: lupul, 'wolf-the'. OCaml writes int list","ml",["let lupul : string list =","  [\"lup\"] (* wolf-the *)"]],
    ["Russian","Dart","Every middle name comes from dad: Ivan Petrovich. Inheritance, built in","dart",["class Ivan extends Pyotr {}", "// hence: Ivan Petrovich"]],
    ["Sanskrit","ALGOL 60","Pāṇini wrote a formal grammar 2,400 years ago. ALGOL 60's BNF was late","alg",["begin","  comment Panini-Backus Form;","end"]],
    ["Sardinian","ABAP","Often called the living language closest to Latin. Latin is COBOL, so: ABAP","abap",["WRITE 'Salude'.","\" still runs the business"]],
    ["Serbian","Clojure","Two alphabets, Cyrillic and Latin, mapped one to one. Clojure and ClojureScript","clj",["(str \"Здраво\" \"Zdravo\")",";; one word, two runtimes"]],
    ["Slovak","D","Close enough to Czech that they understand each other. Czech is C, so: D","d",["import std.stdio;","writeln(\"Ahoj\"); // or C"]],
    ["Slovenian","Racket","Singular, plural, and a form for exactly two: the dual. Racket loves pairs","rkt",["(cons 'midva 'vidva)","; dual: exactly two"]],
    ["Spanish","Go","Direct, fast, half the world speaks it","go",["go hablar()","go hablarMasRapido()"]],
    ["Swahili","Eiffel","Over a dozen noun classes, and every word must agree with its class","e",["class NENO","  -- agrees with its class","end"]],
    ["Swedish","Erlang","Created by Ericsson, a Swedish company","erl",["-module(ericsson).","fika() -> ok."]],
    ["Tamil","Bash","Classical literature from 2,000 years ago, still in daily use. sh is a toddler","sh",["#!/bin/sh","echo \"வணக்கம்\" # forever"]],
    ["Telugu","Elm","Nearly every word ends in a vowel, so it all sounds friendly. Like Elm errors","elm",["-- I think you meant:","view m = text \"నమస్తే\""]],
    ["Thai","Fortran","No spaces between words. Old Fortran ignored spaces entirely too","f",["      DO10I=1,10","C     SPACES ARE OPTIONAL"]],
    ["Turkish","Elixir","Suffix after suffix, like a |> pipe","ex",["\"ev\" |> ler |> im |> den"]],
    ["Ukrainian","Smalltalk","A grammatical case just for addressing someone. Smalltalk sends messages too","st",["olena greet: 'Pryvit'.","\"vocative: Oleno!\""]],
    ["Vietnamese","Swift","Up to two marks on one letter, like ệ. Swift counts it as one Character","swift",["let c = \"ệ\"","print(c.count) // 1"]],
    ["Welsh","Objective-C","One village name has 58 letters. Objective-C method names feel at home","m",["[village pwllgwyngyll:","  gogerychwyrndrobwll];"]],
    ["Yoruba","Wolfram Language","Counts by subtraction: fifteen is 'five less than twenty'. Wolfram keeps up","wl",["15 == 20 - 5","(* True, as in Yoruba *)"]],
    ["Zulu","Scratch","Clicks are real consonants here. In Scratch, clicking is the whole syntax","sb3",["when green flag clicked","say [Sawubona!]"]]
  ]},
  { g: "Bonus", items: [
    ["Ancient Egyptian","Piet","Hieroglyphs are writing in pictures. Piet programs are literally paintings","png",["// this program is a PNG","// 𓂀 𓆣 𓋹"]],
    ["Dothraki","INTERCAL","No word for 'thank you'. INTERCAL rejects programs that don't say PLEASE","i",["PLEASE DO ,1 <- #13","DO GIVE UP"]],
    ["Elvish (Sindarin)","Perl","Perl's C source opens files with Tolkien quotes. Larry Wall is a linguist, too","pl",["print \"Mae govannen\\n\";","# There and back again"]],
    ["Emoji","Emojicode","Yes, there's a real programming language written in emoji","emojic",["🏁 🍇","  😀 🔤Hello!🔤❗️","🍉"]],
    ["Klingon","Brainfuck","Eight symbols, zero mercy. Qapla'!","bf",["++++++++[>++++<-]>.","# Qapla'"]],
    ["Morse code","Whitespace","Dots, dashes and silence. Whitespace only needs spaces, tabs and newlines","ws",["... --- ...","// the rest is invisible"]],
    ["Pirate","R","Arrr. Obviously.","R",["ship <- \"Black Pearl\"","print(\"Arrr\") # R, matey"]],
    ["Toki Pona","Scheme","About 120 words, and you can still say anything. R5RS fits in 50 pages","scm",["(define pona 'good)","(display \"toki!\")"]],
    ["My language isn't here","HTML","Not really a programming language, but we tried","html",["<language>mine</language>"],true]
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
