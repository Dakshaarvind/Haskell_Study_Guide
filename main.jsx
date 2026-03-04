import { useState } from "react";

const expressions = [
  { id: "x01", expr: "1+2", answer: "3", concept: "Basic arithmetic" },
  { id: "x02", expr: "(+) 1 2", answer: "3", concept: "Prefix operator" },
  { id: "x03", expr: "(-) 1 2", answer: "-1", concept: "Prefix operator: 1-2" },
  { id: "x04", expr: "flip (-) 1 2", answer: "1", concept: "flip swaps args → (-) 2 1 = 2-1" },
  { id: "x05", expr: "1 : []", answer: "[1]", concept: "cons onto empty list" },
  { id: "x06", expr: "head [1, 2]", answer: "1", concept: "First element" },
  { id: "x07", expr: "tail [1, 2]", answer: "[2]", concept: "Everything after head" },
  { id: "x08", expr: "1<2", answer: "True", concept: "Comparison → Bool" },
  { id: "x09", expr: 'if 1<2 then "yes" else "no"', answer: '"yes"', concept: "if-then-else expression" },
  { id: "x10", expr: "'a' : \"bc\"", answer: '"abc"', concept: "cons Char onto String" },
  { id: "x11", expr: "[1,2] ++ [3,4]", answer: "[1,2,3,4]", concept: "List concatenation" },
  { id: "x12", expr: '"ab" ++ "cd"', answer: '"abcd"', concept: "String = [Char]" },
  { id: "x13", expr: "foldr (+) 0 [1,2,3]", answer: "6", concept: "1+(2+(3+0)) = 6" },
  { id: "x14", expr: "foldr (-) 0 [1,2,3]", answer: "2", concept: "3-0=3, 2-3=-1, 1-(-1)=2" },
  { id: "x15", expr: "foldl (+) 0 [1,2,3]", answer: "6", concept: "((0+1)+2)+3 = 6" },
  { id: "x16", expr: "foldl (-) 0 [1,2,3]", answer: "-6", concept: "((0-1)-2)-3 = -6" },
  { id: "x17", expr: "foldr (-) 7 [1,2,3]", answer: "-5", concept: "3-7=-4, 2-(-4)=6, 1-6=-5" },
  { id: "x18", expr: "map (2*) [1..10]", answer: "[2,4,6,8,10,12,14,16,18,20]", concept: "map applies fn to each element" },
  { id: "x19", expr: "[2*x | x<-[1..10]]", answer: "[2,4,6,8,10,12,14,16,18,20]", concept: "List comprehension = map" },
  { id: "x20", expr: "take 3 [6,5,4,3,2,1]", answer: "[6,5,4]", concept: "First 3 elements" },
  { id: "x21", expr: "take 2 (map (2*) [3,4,5])", answer: "[6,8]", concept: "map→[6,8,10], take 2" },
  { id: "x22", expr: "take 2 $ map (2*) [3,4,5]", answer: "[6,8]", concept: "$ = low-precedence application" },
  { id: "x23", expr: "take 2 $ (2*) <$> [3,4,5]", answer: "[6,8]", concept: "<$> = fmap = map on lists" },
  { id: "x24", expr: "foldr (++) [] [[1],[],[5,7]]", answer: "[1,5,7]", concept: "Flattens list of lists" },
  { id: "x25", expr: 'foldr (++) "" ["a","","bc"]', answer: '"abc"', concept: "Flattens string list" },
  { id: "x26", expr: "max 1 2", answer: "2", concept: "Returns larger value" },
  { id: "x27", expr: "1 `max` 2", answer: "2", concept: "Backticks = infix notation" },
  { id: "x28", expr: "maximum [1,5,3]", answer: "5", concept: "Max of entire list" },
  { id: "x29", expr: 'flip (foldr (:)) "abc" "def"', answer: '"defabc"', concept: 'Prepends "def" to "abc"' },
  { id: "x30", expr: "foldl (flip(:)) [] [2,4,6]", answer: "[6,4,2]", concept: "flip(:) reverses list" },
  { id: "x31", expr: 'sum [length s | s <- ["a","b","cd"]]', answer: "4", concept: "sum [1,1,2] = 4" },
  { id: "x32", expr: 'fst (1, "abc")', answer: "1", concept: "First of pair" },
  { id: "x33", expr: "snd ([1,2,3], 'a')", answer: "'a'", concept: "Second of pair" },
  { id: "x34", expr: "curry fst 1 2", answer: "1", concept: "curry fst 1 2 = fst(1,2) = 1" },
  { id: "x35", expr: "uncurry (+) (1,2)", answer: "3", concept: "Apply fn to pair" },
  { id: "x36", expr: "(\\x -> 2*x) 5", answer: "10", concept: "Lambda at x=5" },
  { id: "x37", expr: "(\\y -> y*y) 5", answer: "25", concept: "Lambda: y² at y=5" },
  { id: "x38", expr: "(\\z -> 7) 5", answer: "7", concept: "Const function, ignores input" },
  { id: "x39", expr: "(\\x -> (\\x -> x+1) x) 5", answer: "6", concept: "Inner x shadows outer" },
  { id: "x40", expr: "(\\f -> f (f 0)) (\\x -> x+1)", answer: "2", concept: "Apply (+1) twice to 0" },
];

const modules = [
  {
    id: "haskell-vs-c",
    title: "Haskell vs. C — Core Concepts",
    color: "#7c3aed",
    icon: "⚡",
    sections: [
      {
        heading: "Variables: Mutable vs Immutable",
        body: "In C, variables are mutable — x = x + 5 changes x in memory. This is a side effect.\n\nIn Haskell, variables are immutable — x = 5 means x is ALWAYS 5. There is no assignment. Writing x = x + 1 in Haskell would be an infinite recursive definition, not mutation.",
        code: [
          { lang: "C (imperative — mutation)", snippet: "int x = 5;\nx = x + 1;  // x is now 6 — MUTABLE" },
          { lang: "Haskell (functional — immutable)", snippet: "x = 5      -- x is always 5, forever\n-- x = x + 1  would mean x is infinite recursion!" },
        ],
        callout: { type: "exam", text: "Mutable variables are NOT a feature of Haskell — a very common exam question!" }
      },
      {
        heading: "Functions vs. Procedures",
        body: "A PURE FUNCTION maps each input value to exactly one output. Same input always gives same output. No hidden effects.\n\nA PROCEDURE (subroutine) is a named sequence of instructions. It may have SIDE EFFECTS — things it does that aren't shown in its type.\n\nSide effect = anything a procedure does that's not advertised in its type signature.",
        code: [
          { lang: "C procedure (has side effects)", snippet: "void swap(int *a, int *b) {\n  int h = *a; *a = *b; *b = h;\n}  // modifies memory — side effect!" },
          { lang: "Haskell pure function", snippet: "double x = 2 * x\n-- Type: double :: Int -> Int\n-- Everything it does is in the type. Pure!" },
        ],
        callout: { type: "tip", text: "If a function's type is (int) -> (int), a side effect would be it ALSO printing to screen or modifying global state — that's not in the type!" }
      },
      {
        heading: "Conditionals",
        body: "C: if/else is a STATEMENT — it executes code but doesn't return a value.\n\nHaskell: if/then/else is an EXPRESSION — it always returns a value. Both branches MUST have the same type. It's not optional.",
        code: [
          { lang: "C (statement)", snippet: "if (a < b) { return b; }\nelse { return a; }" },
          { lang: "Haskell (expression)", snippet: "myMax a b = if a < b then b else a\n-- Both branches return same type: required!" },
        ],
      },
      {
        heading: "Loops vs. Recursion",
        body: "Haskell has NO loops. C uses for/while with mutable counters. In Haskell, you use recursion instead.\n\nAccumulating parameter technique: carry the result as an argument to make a function tail-recursive.",
        code: [
          { lang: "C for-loop", snippet: "int total = 0;\nfor (int i = 0; i < n; i++)\n  total += arr[i];" },
          { lang: "Haskell naive (NOT tail recursive)", snippet: "sumList [] = 0\nsumList (x:xs) = x + sumList xs\n-- Builds up: 1+(2+(3+0)) — stack grows!" },
          { lang: "Haskell with accumulating parameter (tail recursive)", snippet: "sumAcc acc []     = acc\nsumAcc acc (x:xs) = sumAcc (acc + x) xs\n-- result lives in acc, nothing left to do after call" },
        ],
        callout: { type: "exam", text: "What makes a function tail recursive? It contains exactly ONE recursive call AND that call IS the return value — nothing pending after it." }
      },
      {
        heading: "Tail Call Optimization (TCO)",
        body: "When the last action in a function is the recursive call itself (tail position), the compiler can REUSE the current stack frame instead of creating a new one. This makes it as efficient as a loop — O(1) stack space.\n\nfoldl is tail recursive (accumulator pattern).\nfoldr is NOT tail recursive (it must apply f after the recursive call returns).",
        callout: { type: "tip", text: "foldl = tail recursive = like a loop. foldr = NOT tail recursive = builds a chain of deferred work on the stack." }
      },
    ]
  },
  {
    id: "lists",
    title: "Lists in Haskell",
    color: "#0369a1",
    icon: "📋",
    sections: [
      {
        heading: "Syntactic Sugar & Constructors",
        body: "Lists are built from just TWO constructors:\n\n(:) 'Cons' — prepend one element to a list\n[] 'Nil' — the empty list\n\n[1, 2, 3] is syntactic sugar. The compiler rewrites it to 1:(2:(3:[])).",
        code: [
          { lang: "All of these are identical in Haskell", snippet: "[1, 2, 3]\n1 : [2, 3]\n1 : 2 : [3]\n1 : 2 : 3 : []\n1 : (2 : (3 : []))  -- most explicit form" },
        ],
        callout: { type: "exam", text: "Exam Q: What is [1,2,3] as syntactic sugar? → 1:(2:(3:[]))" }
      },
      {
        heading: "Pattern Matching on Lists",
        body: "You destructure a list into its head x and tail xs using pattern matching. This is the foundation of all list functions.",
        code: [
          { lang: "Haskell", snippet: "head (x : _)  = x       -- head :: [a] -> a\ntail (_ : xs) = xs      -- tail :: [a] -> [a]\n\nproduct [] = 1\nproduct (x:xs) = x * product xs\n\nlength [] = 0\nlength (_:xs) = 1 + length xs" },
        ],
      },
      {
        heading: "foldr — The Universal List Pattern",
        body: "foldr captures the most common list recursion pattern. Think of it as: replace every (:) with f, and replace [] with z.\n\nfoldr f z [a, b, c]  =  f a (f b (f c z))",
        code: [
          { lang: "Visualizing foldr", snippet: "-- Original list:\n1 : (2 : (3 : []))\n\n-- foldr (+) 0 replaces : with + and [] with 0:\n1 + (2 + (3 + 0))  =  6\n\n-- foldr (:) [] = identity! (copies list)\n-- foldr (++) [] = flatten list of lists" },
        ],
        callout: { type: "exam", text: "foldr (++) [] = flattens a list of lists. foldr (:) [] = copies a list (identity)." }
      },
      {
        heading: "Step-by-Step: foldr with subtraction",
        body: "For foldr with a non-commutative operator like (-), ALWAYS work RIGHT TO LEFT:",
        code: [
          { lang: "foldr (-) 0 [1,2,3] — work right to left", snippet: "Step 1 (rightmost): 3 - 0  =  3\nStep 2:             2 - 3  = -1\nStep 3:             1 -(-1) =  2  ← ANSWER" },
          { lang: "foldl (-) 0 [1,2,3] — work left to right", snippet: "Step 1 (leftmost): 0 - 1  = -1\nStep 2:           -1 - 2  = -3\nStep 3:           -3 - 3  = -6  ← ANSWER" },
        ],
      },
    ]
  },
  {
    id: "adt",
    title: "Algebraic Data Types (ADTs)",
    color: "#047857",
    icon: "🧩",
    sections: [
      {
        heading: "The 'data' Keyword",
        body: "You define your own types with the data keyword. Each definition introduces:\n• A type name (used in type signatures)\n• One or more data constructors (used to create values)\n• Optional type parameters",
        code: [
          { lang: "Haskell", snippet: "data Bool = False | True\n--   ^type   ^data constructors\n\ndata Maybe a = Nothing | Just a\n--       ^type param\n\ndata Shape = Circle Float Float\n           | Rectangle Float Float" },
        ],
      },
      {
        heading: "Sum Types (Co-Products)",
        body: "A Sum type = a value is ONE OF several alternatives.\n\nIn other languages: enums, tagged unions, variant types, choice types.\n\nKeyword: OR, disjunction, alternative, enum, union, variant.",
        code: [
          { lang: "Haskell", snippet: "data Bool = False | True\n-- A Bool is either False OR True\n\ndata Maybe a = Nothing | Just a\n-- A Maybe is either Nothing OR Just-something\n\ndata Shape = Circle Float\n           | Rectangle Float Float\n-- A Shape is Circle OR Rectangle" },
          { lang: "C equivalent (tagged union)", snippet: "enum ShapeTag { CIRCLE, RECT };\nstruct Shape {\n  enum ShapeTag tag;\n  union { float r; struct { float w,h; }; };\n};" },
        ],
        callout: { type: "exam", text: "Enumerated type, tagged union, variant type, choice type → ALL are Sum/Co-Product types." }
      },
      {
        heading: "Product Types",
        body: "A Product type = a value holds ALL fields at once.\n\nIn other languages: structs, records, tuples.\n\nKeyword: AND, conjunction, tuple, struct, record.",
        code: [
          { lang: "Haskell", snippet: "data Point = Point Float Float\n-- A Point has BOTH an x AND a y\n\ndata (a, b) = (a, b)  -- built-in tuple (product)\nfst (a, _) = a\nsnd (_, b) = b\n-- fst and snd are PROJECTION functions" },
          { lang: "C equivalent", snippet: "struct Point {\n  float x;\n  float y;  // has BOTH x AND y\n};" },
        ],
        callout: { type: "exam", text: "fst and snd are called Projection functions. Tuple/Struct/Record = Product type." }
      },
      {
        heading: "Type Recursion",
        body: "An ADT can refer to itself in its own definition — this creates recursive data structures like lists and trees.",
        code: [
          { lang: "Haskell", snippet: "-- My own list type\ndata List a = Nil | Cons a (List a)\n--                         ^ refers to itself!\n\n-- A binary tree\ndata Tree a = Leaf\n            | Node (Tree a) a (Tree a)\n--                  ^         ^ recursive!" },
        ],
      },
    ]
  },
  {
    id: "typeclasses",
    title: "Type Classes",
    color: "#b45309",
    icon: "🔌",
    sections: [
      {
        heading: "What is a Type Class?",
        body: "Type classes in Haskell are like interfaces in Java. They define a set of methods that a type must implement to 'join' the class.\n\nclass keyword — define a type class and declare its method signatures\ninstance keyword — declare that a specific type implements the class",
        code: [
          { lang: "Defining and using a type class", snippet: "-- Define the class (like a Java interface)\nclass Describable a where\n  describe :: a -> String\n\n-- Make a type an instance\ndata Color = Red | Green | Blue\n\ninstance Describable Color where\n  describe Red   = \"red\"\n  describe Green = \"green\"\n  describe Blue  = \"blue\"\n\n-- Now: describe Red  → \"red\"" },
        ],
        callout: { type: "tip", text: "class = define the interface. instance = implement the interface for a specific type." }
      },
      {
        heading: "Key Type Classes to Know",
        body: "",
        table: [
          ["Type Class", "What it means", "Key methods"],
          ["Show", "Can convert to String", "show :: a -> String"],
          ["Eq", "Can test equality", "(==) :: a -> a -> Bool"],
          ["Ord", "Can be ordered", "(<), (>), max, min, compare"],
          ["Num", "Numeric operations", "(+), (-), (*), abs, negate"],
          ["Foldable", "Can be folded/reduced", "foldr, sum, product, length"],
        ]
      },
      {
        heading: "deriving — Automatic Instances",
        body: "The deriving clause tells Haskell: 'automatically write the instance for me.' This works for Show, Eq, Ord, and a few others.",
        code: [
          { lang: "Haskell", snippet: "data Color = Red | Green | Blue\n  deriving (Show, Eq, Ord)\n\n-- These now work automatically:\nshow Red        -- \"Red\"\nRed == Green    -- False\nRed < Blue      -- True (order = definition order)" },
        ],
        callout: { type: "exam", text: "Deriving clause → Automatically generates instance definitions for certain type classes." }
      },
      {
        heading: "Making a Custom Type Foldable",
        body: "This is a KEY example from your course. You define your own list type, make it Foldable by implementing foldr, and then sum/product/length work automatically — you never defined them on your type!",
        code: [
          { lang: "Haskell", snippet: "data MyList a = Nil | Cons a (MyList a)\n\ninstance Foldable MyList where\n  foldr f z Nil         = z\n  foldr f z (Cons x xs) = f x (foldr f z xs)\n\n-- These all work NOW for FREE:\nsum    (Cons 1 (Cons 2 (Cons 3 Nil)))   -- 6\nproduct (Cons 2 (Cons 3 Nil))           -- 6\nlength  (Cons 'a' (Cons 'b' Nil))       -- 2" },
        ],
      },
    ]
  },
  {
    id: "trees",
    title: "Trees in C & Haskell",
    color: "#9f1239",
    icon: "🌳",
    sections: [
      {
        heading: "Binary Tree Definition",
        body: "A binary tree is the classic recursive ADT. Each node has a value plus a left and right subtree. A Leaf is the base case (empty).",
        code: [
          { lang: "Haskell", snippet: "data Tree a = Leaf\n            | Node (Tree a) a (Tree a)\n--                  ^left  ^val ^right" },
          { lang: "C", snippet: "struct Node {\n  int value;\n  struct Node *left;\n  struct Node *right;\n  // NULL pointer = Leaf\n};" },
        ],
      },
      {
        heading: "Tree Traversal",
        body: "Three traversal orders — defined by WHEN you process the root relative to subtrees:\n\n• In-order:   Left → Root → Right   (gives sorted order for a BST!)\n• Pre-order:  Root → Left → Right\n• Post-order: Left → Right → Root",
        code: [
          { lang: "Haskell in-order traversal", snippet: "toList :: Tree a -> [a]\ntoList Leaf         = []\ntoList (Node l x r) = toList l ++ [x] ++ toList r\n\n-- For a BST, this produces a SORTED list" },
        ],
      },
      {
        heading: "Tree Sort",
        body: "Tree sort = insert all elements into a BST, then in-order traversal gives a sorted list.",
        code: [
          { lang: "Haskell", snippet: "insert :: Ord a => a -> Tree a -> Tree a\ninsert x Leaf = Node Leaf x Leaf\ninsert x (Node l v r)\n  | x < v    = Node (insert x l) v r\n  | x > v    = Node l v (insert x r)\n  | otherwise = Node l v r  -- duplicate\n\ntreeSort :: Ord a => [a] -> [a]\ntreeSort xs = toList (foldr insert Leaf xs)" },
        ],
        callout: { type: "tip", text: "Tree sort is NOT tail recursive. The insert function IS tail recursive. toList (traversal) is NOT." }
      },
      {
        heading: "Counting Nodes — Exam Pattern",
        body: "A common exam question: how many nodes in a given tree expression?",
        code: [
          { lang: "Haskell", snippet: "countN :: Tree a -> Int\ncountN Leaf         = 0\ncountN (Node l _ r) = 1 + countN l + countN r\n\n-- From last year's exam:\n-- Node 1 (Node 2 Leaf Leaf) (Node 3 Leaf Leaf)\n--       ↑      ↑                  ↑\n--  root node  left node         right node\n-- countN = 1 + 1 + 1 = 3" },
        ],
      },
    ]
  },
];

const examCards = [
  { q: "Pure functional programming =?", a: "An expression has NO side effects" },
  { q: "NOT a Haskell feature?", a: "Mutable variables" },
  { q: "What makes a function tail recursive?", a: "Exactly ONE recursive call AND it IS the return value" },
  { q: "foldl vs foldr — which is tail recursive?", a: "foldl IS tail recursive. foldr is NOT." },
  { q: "[1,2,3] syntactic sugar is?", a: "1 : (2 : (3 : []))" },
  { q: "foldr (++) [] does what?", a: "Flattens a list of lists" },
  { q: "Haskell's alternative to NULL?", a: "Maybe — an algebraic data type (Sum type)" },
  { q: "fst and snd are what kind of functions?", a: "Projection functions" },
  { q: "Enumerated type is a __ type?", a: "Sum / Co-Product type" },
  { q: "Struct / Record is a __ type?", a: "Product type" },
  { q: "Tagged union / variant is a __ type?", a: "Sum / Co-Product type" },
  { q: "Tuple is a __ type?", a: "Product type" },
  { q: "What does the 'deriving' clause do?", a: "Automatically generates instance definitions for certain type classes" },
  { q: "Type classes are like __ in Java?", a: "Interfaces" },
  { q: "Keyword to define a type class?", a: "class" },
  { q: "Keyword to make a type an instance of a class?", a: "instance" },
  { q: "What is a recursive data type?", a: "A type that refers to itself in its own definition (e.g. List, Tree)" },
  { q: "Accumulating parameter technique does what?", a: "Carries result as a function argument — converts naive recursion to tail recursion" },
  { q: "int x = 5 is functional or imperative?", a: "Imperative (mutable variable)" },
  { q: "f(int x){ return 2*x+1; } is functional or imperative?", a: "Functional (pure, no side effects)" },
  { q: "void swap(int *a, int *b) is functional or imperative?", a: "Imperative (side effects: modifies memory)" },
  { q: "What is a side effect?", a: "Anything a procedure does that is NOT advertised in its type signature" },
  { q: "In-order traversal of a BST gives?", a: "A sorted list" },
  { q: "keyword to define a new type in Haskell?", a: "data" },
];

// ── tiny components ──────────────────────────────────────────────────────────

function Callout({ type, text }) {
  const s = type === "exam"
    ? { bg: "#2d1b00", border: "#d97706", icon: "📝", label: "EXAM TIP", c: "#fbbf24" }
    : { bg: "#0f1f2d", border: "#0284c7", icon: "💡", label: "KEY IDEA", c: "#38bdf8" };
  return (
    <div style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 6, padding: "10px 14px", marginTop: 10, display: "flex", gap: 8 }}>
      <span>{s.icon}</span>
      <div>
        <span style={{ color: s.c, fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>{s.label}: </span>
        <span style={{ color: "#cbd5e1", fontSize: 13 }}>{text}</span>
      </div>
    </div>
  );
}

function Code({ lang, snippet }) {
  return (
    <div style={{ marginTop: 8 }}>
      {lang && <div style={{ fontSize: 10, color: "#6b7280", letterSpacing: 1, marginBottom: 3, textTransform: "uppercase" }}>{lang}</div>}
      <pre style={{ background: "#0d1117", border: "1px solid #21262d", borderRadius: 6, padding: "10px 14px", margin: 0, overflowX: "auto", fontSize: 12.5, lineHeight: 1.75, color: "#c9d1d9", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{snippet}</pre>
    </div>
  );
}

function DataTable({ rows }) {
  const [header, ...body] = rows;
  return (
    <div style={{ overflowX: "auto", marginTop: 10 }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr>{header.map((h, i) => <th key={i} style={{ textAlign: "left", padding: "7px 12px", background: "#1e2030", color: "#94a3b8", borderBottom: "2px solid #2d3148", fontSize: 11, letterSpacing: 1, textTransform: "uppercase" }}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {body.map((row, ri) => (
            <tr key={ri} style={{ background: ri % 2 === 0 ? "#16181f" : "#1a1d28" }}>
              {row.map((cell, ci) => <td key={ci} style={{ padding: "7px 12px", color: ci === 0 ? "#fbbf24" : "#94a3b8", borderBottom: "1px solid #1e2030", fontFamily: "'Courier New', monospace" }}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── main ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [tab, setTab] = useState("modules");
  const [openMod, setOpenMod] = useState("haskell-vs-c");
  const [revExpr, setRevExpr] = useState({});
  const [revExam, setRevExam] = useState({});
  const [allShown, setAllShown] = useState(false);

  const TABS = [
    { id: "modules", label: "📚 Course Modules" },
    { id: "expressions", label: "🔢 40 Expressions" },
    { id: "exam", label: "📝 Exam Q&A" },
  ];

  return (
    <div style={{ fontFamily: "'Courier New', monospace", background: "#0f1117", minHeight: "100vh", color: "#e2e8f0" }}>
      {/* header */}
      <div style={{ background: "linear-gradient(135deg,#1e1b4b,#312e81,#1e1b4b)", padding: "28px 24px 20px", borderBottom: "2px solid #4f46e5" }}>
        <div style={{ maxWidth: 920, margin: "0 auto" }}>
          <div style={{ fontSize: 10, color: "#818cf8", letterSpacing: 3, marginBottom: 6 }}>CECS 342 — MIDTERM PREP</div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 900, color: "#fff" }}>Haskell Complete Study Guide</h1>
          <p style={{ margin: "6px 0 0", color: "#a5b4fc", fontSize: 13 }}>All modules · click to reveal answers · study smart 🎯</p>
        </div>
      </div>

      {/* tabs */}
      <div style={{ background: "#16181f", borderBottom: "1px solid #2d3148", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 920, margin: "0 auto", display: "flex" }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ background: "none", border: "none", padding: "13px 18px", color: tab === t.id ? "#818cf8" : "#6b7280", fontFamily: "'Courier New', monospace", fontSize: 12.5, fontWeight: tab === t.id ? 700 : 400, cursor: "pointer", borderBottom: tab === t.id ? "2px solid #818cf8" : "2px solid transparent" }}>{t.label}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 920, margin: "0 auto", padding: "24px 16px" }}>

        {/* ── MODULES ── */}
        {tab === "modules" && (
          <div style={{ display: "grid", gap: 10 }}>
            {modules.map(mod => (
              <div key={mod.id} style={{ background: "#16181f", border: `1px solid ${openMod === mod.id ? mod.color : "#2d3148"}`, borderRadius: 10, overflow: "hidden" }}>
                <button onClick={() => setOpenMod(openMod === mod.id ? null : mod.id)} style={{ width: "100%", background: "none", border: "none", cursor: "pointer", padding: "15px 20px", textAlign: "left", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ width: 34, height: 34, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, background: openMod === mod.id ? mod.color + "25" : "#1e2030" }}>{mod.icon}</span>
                    <span style={{ color: "#e2e8f0", fontFamily: "'Courier New', monospace", fontWeight: 700, fontSize: 14.5 }}>{mod.title}</span>
                  </div>
                  <span style={{ color: mod.color, fontSize: 16 }}>{openMod === mod.id ? "▲" : "▼"}</span>
                </button>

                {openMod === mod.id && (
                  <div style={{ padding: "0 20px 20px", borderTop: `1px solid ${mod.color}22` }}>
                    {mod.sections.map((sec, i) => (
                      <div key={i}>
                        <div style={{ height: 18 }} />
                        {i > 0 && <div style={{ borderTop: "1px solid #1e2030", marginBottom: 18 }} />}
                        <h4 style={{ color: "#e2e8f0", fontSize: 14.5, margin: "0 0 8px", fontWeight: 700 }}>{sec.heading}</h4>
                        {sec.body && <p style={{ color: "#94a3b8", fontSize: 13.5, margin: "0 0 6px", lineHeight: 1.75, whiteSpace: "pre-line" }}>{sec.body}</p>}
                        {sec.code && sec.code.map((c, ci) => <Code key={ci} lang={c.lang} snippet={c.snippet} />)}
                        {sec.table && <DataTable rows={sec.table} />}
                        {sec.callout && <Callout type={sec.callout.type} text={sec.callout.text} />}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── EXPRESSIONS ── */}
        {tab === "expressions" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <p style={{ margin: 0, color: "#9ca3af", fontSize: 13 }}>Click any row to reveal its answer</p>
              <button onClick={() => { const next = !allShown; if (next) { const a = {}; expressions.forEach(e => a[e.id] = true); setRevExpr(a); } else setRevExpr({}); setAllShown(next); }} style={{ background: "#312e81", border: "1px solid #4f46e5", color: "#a5b4fc", padding: "6px 14px", borderRadius: 6, cursor: "pointer", fontFamily: "'Courier New', monospace", fontSize: 12 }}>{allShown ? "Hide All" : "Reveal All"}</button>
            </div>
            <div style={{ display: "grid", gap: 6 }}>
              {expressions.map((e, i) => (
                <div key={e.id} onClick={() => setRevExpr(p => ({ ...p, [e.id]: !p[e.id] }))} style={{ background: revExpr[e.id] ? "#1a1f35" : "#16181f", border: `1px solid ${revExpr[e.id] ? "#4f46e5" : "#2d3148"}`, borderRadius: 8, padding: "11px 16px", cursor: "pointer", display: "grid", gridTemplateColumns: "28px 1fr auto", gap: 10, alignItems: "center" }}>
                  <span style={{ color: "#4b5563", fontSize: 11, fontWeight: 700 }}>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <code style={{ color: "#93c5fd", fontSize: 13.5 }}>{e.expr}</code>
                    {revExpr[e.id] && <div style={{ marginTop: 5 }}><span style={{ color: "#34d399", fontSize: 14, fontWeight: 700 }}>→ {e.answer}</span><span style={{ color: "#6b7280", fontSize: 11, marginLeft: 12 }}>{e.concept}</span></div>}
                  </div>
                  <span style={{ color: "#4b5563" }}>{revExpr[e.id] ? "▲" : "▼"}</span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 20, background: "#1a1209", border: "1px solid #78350f", borderRadius: 8, padding: 16 }}>
              <div style={{ color: "#fbbf24", fontWeight: 700, marginBottom: 10, fontSize: 14 }}>⚡ The Tricky Ones — memorize these</div>
              {[
                ["flip (-) 1 2", "flip swaps args → (-) 2 1 = 2-1 = 1"],
                ["foldr (-) 0 [1,2,3]", "Right to left: 3-0=3, 2-3=-1, 1-(-1) = 2"],
                ["foldl (-) 0 [1,2,3]", "Left to right: 0-1=-1, -1-2=-3, -3-3 = -6"],
                ['flip (foldr (:)) "abc" "def"', 'flip swaps args → foldr (:) "abc" "def" = "defabc"'],
                ["foldl (flip(:)) [] [2,4,6]", "flip(:) reverses cons order → builds backwards = [6,4,2]"],
                ["(\\x->(\\x->x+1) x) 5", "Inner lambda shadows outer x, +1 applied to 5 = 6"],
                ["(\\f->f(f 0))(\\x->x+1)", "Apply (+1) to 0 → 1, apply (+1) again → 2"],
              ].map(([expr, exp], i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: "5px 0", borderBottom: i < 6 ? "1px solid #2d1b00" : "none", fontSize: 12.5 }}>
                  <code style={{ color: "#fcd34d" }}>{expr}</code>
                  <span style={{ color: "#d97706" }}>{exp}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── EXAM Q&A ── */}
        {tab === "exam" && (
          <div>
            <p style={{ color: "#9ca3af", fontSize: 13, margin: "0 0 14px" }}>Questions spanning ALL modules — click to reveal. These are the exact concepts your prof likes to test.</p>
            <div style={{ display: "grid", gap: 6 }}>
              {examCards.map((item, i) => (
                <div key={i} onClick={() => setRevExam(p => ({ ...p, [i]: !p[i] }))} style={{ background: revExam[i] ? "#0f2027" : "#16181f", border: `1px solid ${revExam[i] ? "#0ea5e9" : "#2d3148"}`, borderRadius: 8, padding: "13px 16px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <span style={{ color: "#4b5563", fontSize: 11, marginRight: 8 }}>Q{i + 1}.</span>
                    <span style={{ color: "#e2e8f0", fontSize: 13.5 }}>{item.q}</span>
                    {revExam[i] && <p style={{ margin: "7px 0 0 20px", color: "#34d399", fontSize: 14, fontWeight: 700 }}>→ {item.a}</p>}
                  </div>
                  <span style={{ color: "#4b5563", marginLeft: 12, flexShrink: 0 }}>{revExam[i] ? "▲" : "▼"}</span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 24, background: "#0a140a", border: "1px solid #166534", borderRadius: 8, padding: 16 }}>
              <div style={{ color: "#4ade80", fontWeight: 700, fontSize: 14, marginBottom: 12 }}>🗂️ Type Classification Cheat Sheet</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, fontSize: 13 }}>
                {[
                  ["Tuple", "Product"],
                  ["Struct / Record", "Product"],
                  ["Enum", "Sum / Co-Product"],
                  ["Tagged Union", "Sum / Co-Product"],
                  ["Variant / Choice type", "Sum / Co-Product"],
                  ["Maybe a", "Sum (Nothing | Just a)"],
                  ["Binary Tree", "Recursive ADT"],
                  ["Linked List", "Recursive ADT"],
                  ["fst, snd", "Projection functions"],
                  ["(:)", "Cons constructor"],
                  ["[]", "Nil constructor"],
                  ["data keyword", "Defines an ADT"],
                  ["class keyword", "Defines a type class"],
                  ["instance keyword", "Implements a type class"],
                  ["deriving", "Auto-generates instances"],
                  ["Foldable", "Has foldr, sum, length, etc."],
                ].map(([term, type], i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 10px", background: "#0f1f0f", borderRadius: 4 }}>
                    <code style={{ color: "#86efac" }}>{term}</code>
                    <code style={{ color: "#4ade80", fontWeight: 700 }}>{type}</code>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      <div style={{ padding: "16px 24px", textAlign: "center", color: "#374151", fontSize: 11 }}>CECS 342 Midterm Prep — You got this! 🍀</div>
    </div>
  );
}
