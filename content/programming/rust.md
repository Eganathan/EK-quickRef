---
title: "Rust"
date: 2026-12-12T00:00:00Z
lastmod: 2026-12-14T00:00:00Z
draft: false
description: "Rust programming language reference covering Cargo, ownership and borrowing, types, traits, error handling, collections, concurrency, testing and best practices."
categories: ["programming"]
tags: ["rust", "cargo", "programming", "systems", "memory-safety", "ownership", "concurrency"]
---

## Overview

Rust is a statically typed, compiled language that gives you the speed of C and C++ with memory safety checked at compile time. It has no garbage collector: instead, **ownership** and **borrowing** rules, checked by the compiler, decide when memory is freed and stop whole classes of bugs (use after free, data races, null pointer errors) before the program runs. Rust is used for command-line tools, web back ends, embedded systems, operating system components, WebAssembly, and anywhere that needs both control and safety.

Key ideas to hold on to:

- **Every value has one owner**, and the value is dropped when the owner goes out of scope.
- **References borrow** a value: any number of shared references (`&T`) or exactly one mutable reference (`&mut T`), never both at once.
- **No null**: absence is `Option<T>`, and failure is `Result<T, E>`. The compiler makes you handle both.
- **Traits** describe shared behaviour, and **generics** are checked at compile time with no runtime cost.
- Most mistakes are compile errors. The messages are detailed: read them.

The newest stable release when this page was written is **Rust 1.100.1** (2026-11-25). Every example here is compiled, and the ones that print are run and compared with their `// Output:` lines, with Rust 1.100.1 and with 1.85, in editions 2021 and 2024. A few examples need a newer compiler than 1.85 and say so.

## Installation

### Install with rustup
```bash
# macOS, Linux (installs rustc, cargo and rustup)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Windows: download rustup-init.exe from https://rustup.rs

# Check
rustc --version
cargo --version

# Update to the newest stable (a new version comes out about every six weeks)
rustup update

# Other channels and extra components
rustup toolchain install nightly
rustup component add clippy rustfmt rust-analyzer
rustup target add wasm32-unknown-unknown
rustup show
```

### Editions
An **edition** is an opt-in set of language changes that never breaks old code: crates of different editions work together.

| Edition | Year | Notes |
|---|---|---|
| 2015 | 2015 | The original |
| 2018 | 2018 | Modules and `async` keyword, NLL borrow checker |
| 2021 | 2021 | Closures capture disjoint fields, arrays by value in `for`, `TryFrom` in the prelude |
| 2024 | 2025 | Stable since Rust 1.85. `gen` is a reserved keyword, `unsafe extern` blocks, stricter `unsafe` rules, tail-expression temporaries drop earlier |

```toml
# Cargo.toml
[package]
name = "myapp"
version = "0.1.0"
edition = "2024"
```

`cargo fix --edition` updates most code for you.

## Cargo

Cargo is the build tool, package manager, test runner and documentation generator.

### Projects
```bash
cargo new myapp            # a binary crate (src/main.rs)
cargo new mylib --lib      # a library crate (src/lib.rs)
cargo init                 # make the current folder a project

cargo build                # debug build into target/debug
cargo build --release      # optimised build into target/release
cargo run                  # build and run
cargo run -- arg1 arg2     # arguments after -- go to your program
cargo check                # type-check only: much faster than build
```

### Everyday commands
```bash
cargo test                 # run the tests
cargo test name            # only tests whose name contains "name"
cargo test -- --nocapture  # show println! output of passing tests
cargo fmt                  # format the code
cargo clippy               # lints, many with fixes
cargo doc --open           # build and open the documentation
cargo add serde            # add a dependency to Cargo.toml
cargo add tokio -F full    # with features
cargo remove serde
cargo update               # update Cargo.lock within the allowed versions
cargo tree                 # the dependency tree
cargo clean                # delete target/
```

### Cargo.toml
```toml
[package]
name = "myapp"
version = "0.1.0"
edition = "2024"
rust-version = "1.85"          # the oldest compiler this crate supports

[dependencies]
serde = { version = "1", features = ["derive"] }
rand = "0.8"                   # means ^0.8: any 0.8.x

[dev-dependencies]
pretty_assertions = "1"        # only for tests and examples

[features]
default = []
fast = []                      # enable with --features fast

[profile.release]
lto = true                     # smaller, faster, slower to build
codegen-units = 1
strip = true
```

### Layout
```text
myapp/
├── Cargo.toml
├── Cargo.lock           # commit it for applications
├── src/
│   ├── main.rs          # binary entry point
│   ├── lib.rs           # library root (optional)
│   └── bin/other.rs     # more binaries
├── tests/               # integration tests
├── benches/             # benchmarks
└── examples/            # cargo run --example name
```

### Workspaces
```toml
# Cargo.toml at the top
[workspace]
members = ["app", "core", "cli"]
resolver = "2"
```

## Basic Syntax

### Hello World
```rust
fn main() {
    println!("Hello, world!");
}
// Output: Hello, world!
```

### Comments
```rust ignore
// A line comment
/* A block comment, /* which can nest */ */

/// A doc comment for the item below it (Markdown).
fn documented() {}

//! A doc comment for the enclosing module or crate (at the top of a file).
```

### Printing and Formatting
`println!`, `print!`, `eprintln!` (to standard error), `format!` (to a `String`) and `write!` all use the same format strings.

```rust
fn main() {
    let name = "Ada";
    let n = 42;
    let pi = 3.14159265;

    println!("{} is {}", name, n);            // positional
    println!("{name} is {n}");                // names captured from scope
    println!("{0} {1} {0}", "a", "b");        // by index
    println!("{x} {y}", x = 1, y = 2);        // named arguments
    println!("{:?}", (1, "two"));             // Debug
    println!("{:#?}", vec![1, 2]);            // pretty Debug
    println!("[{:>6}]", n);                   // right-align in 6
    println!("[{:<6}]", n);                   // left-align
    println!("[{:^6}]", n);                   // centre
    println!("[{:06}]", n);                   // zero-pad
    println!("{:.2}", pi);                    // 2 decimals
    println!("{:8.3}", pi);                   // width 8, 3 decimals
    println!("{:+}", n);                      // always show the sign
    println!("{:#x} {:#b} {:o}", 255, 5, 8);  // hex, binary, octal
    println!("{{braces}}");                   // literal braces
}
// Output: Ada is 42
// Output: Ada is 42
// Output: a b a
// Output: 1 2
// Output: (1, "two")
// Output: [
// Output:     1,
// Output:     2,
// Output: ]
// Output: [    42]
// Output: [42    ]
// Output: [  42  ]
// Output: [000042]
// Output: 3.14
// Output:    3.142
// Output: +42
// Output: 0xff 0b101 10
// Output: {braces}
```

## Variables and Mutability

### let, mut and Shadowing
Variables are **immutable by default**. Add `mut` to change one. Shadowing makes a new variable with the same name, and can even change its type.

```rust
fn main() {
    let x = 5;
    // x = 6;              // error: cannot assign twice to immutable variable
    let mut count = 0;
    count += 1;

    let spaces = "   ";     // a &str
    let spaces = spaces.len(); // shadowed: now a usize
    println!("{x} {count} {spaces}");

    let (a, b) = (1, 2);    // destructuring
    let [first, .., last] = [10, 20, 30, 40];
    println!("{a} {b} {first} {last}");

    let y;                   // declare now, assign once later
    y = 7;
    println!("{y}");
}
// Output: 5 1 3
// Output: 1 2 10 40
// Output: 7
```

```rust compile_fail
fn main() {
    let x = 5;
    x = 6; // error[E0384]: cannot assign twice to immutable variable
}
```

### Constants and Statics
```rust
const MAX_POINTS: u32 = 100_000;       // inlined at every use; type is required
static GREETING: &str = "hello";        // one fixed address for the whole program

fn main() {
    println!("{MAX_POINTS} {GREETING}");
}
// Output: 100000 hello
```

`static mut` needs `unsafe` to use and is best avoided: use `std::sync::atomic`, `OnceLock` or `LazyLock` instead.

## Data Types

### Scalar Types
| Type | Examples | Notes |
|---|---|---|
| Signed integers | `i8 i16 i32 i64 i128 isize` | `i32` is the default |
| Unsigned integers | `u8 u16 u32 u64 u128 usize` | `usize` indexes and sizes |
| Floats | `f32 f64` | `f64` is the default |
| Boolean | `bool` | `true`, `false` |
| Character | `char` | 4 bytes, one Unicode scalar value: `'a'`, `'é'`, `'😀'` |

```rust
fn main() {
    let a = 1_000_000;         // underscores for readability
    let b = 0xff;              // hex
    let c = 0o77;              // octal
    let d = 0b1010_1010;       // binary
    let e = b'A';              // a u8 byte literal
    let f = 2.5e3;             // float
    let g: u8 = 200;
    let ch = '😀';
    println!("{a} {b} {c} {d} {e} {f} {g} {ch}");
    println!("{} {}", i32::MAX, u8::MIN);
}
// Output: 1000000 255 63 170 65 2500 200 😀
// Output: 2147483647 0
```

### Integer Overflow
In a debug build, overflow panics. In a release build it wraps. Choose the behaviour you want with explicit methods:

```rust
fn main() {
    let x: u8 = 250;
    println!("{:?}", x.checked_add(10));   // None on overflow
    println!("{}", x.wrapping_add(10));    // wraps around
    println!("{}", x.saturating_add(10));  // stops at the maximum
    println!("{:?}", x.overflowing_add(10)); // (result, did_overflow)
}
// Output: None
// Output: 4
// Output: 255
// Output: (4, true)
```

### Casting and Parsing
```rust
fn main() {
    let a = 300_i32 as u8;        // as truncates: 300 -> 44
    let b = -1_i32 as u32;        // 4294967295
    let c = 3.99_f64 as i32;      // 3 (towards zero)
    let d = 65_u8 as char;        // 'A'
    println!("{a} {b} {c} {d}");

    let n: i32 = "42".parse().unwrap();
    let bad = "abc".parse::<i32>();
    println!("{n} {:?}", bad.is_err());

    let small: Result<u8, _> = u8::try_from(300_i32); // checked conversion
    println!("{:?}", small.is_err());
    let wide = i64::from(7_i32);                      // lossless conversion
    println!("{wide}");
}
// Output: 44 4294967295 3 A
// Output: 42 true
// Output: true
// Output: 7
```

### Tuples
```rust
fn main() {
    let t = (500, 6.4, "hi");
    let (x, y, z) = t;            // destructure
    println!("{} {} {} {}", t.0, x, y, z);
    let unit = ();                // the empty tuple, "nothing"
    println!("{:?}", unit);
}
// Output: 500 500 6.4 hi
// Output: ()
```

### Arrays and Slices
An array has a fixed length known at compile time. A slice (`&[T]`) is a view into any contiguous run of elements.

```rust
fn main() {
    let a = [1, 2, 3, 4, 5];
    let zeros = [0; 4];            // [0, 0, 0, 0]
    let first = a[0];
    println!("{first} {} {:?}", a.len(), zeros);

    let s = &a[1..4];              // [2, 3, 4]
    println!("{:?} {:?} {:?}", s, &a[..2], &a[3..]);
    println!("{:?} {:?}", s.first(), s.get(10)); // get returns an Option

    // a[10] would panic at runtime: index out of bounds
}
// Output: 1 5 [0, 0, 0, 0]
// Output: [2, 3, 4] [1, 2] [4, 5]
// Output: Some(2) None
```

## Strings

Rust has two main string types, and both are always valid UTF-8:

- `&str`: a borrowed view of text (string literals are `&'static str`).
- `String`: an owned, growable string on the heap.

```rust
fn main() {
    let mut s = String::from("hello");
    s.push(' ');
    s.push_str("world");
    s += "!";
    println!("{s} {} {}", s.len(), s.is_empty());

    let t = "  Rust is fun  ";
    println!("[{}]", t.trim());
    println!("{}", t.to_uppercase());
    println!("{}", "a,b,c".split(',').collect::<Vec<_>>().join("-"));
    println!("{}", "hello".replace("l", "L"));
    println!("{} {}", "hello".contains("ell"), "hello".starts_with("he"));
    println!("{:?}", "hello".find('l'));
    println!("{}", "abc".repeat(2));

    let words: Vec<&str> = "one two  three".split_whitespace().collect();
    println!("{:?}", words);
    let lines: Vec<&str> = "a\nb\nc".lines().collect();
    println!("{:?}", lines);

    let msg = format!("{}-{}", "x", 1);
    println!("{msg}");
}
// Output: hello world! 12 false
// Output: [Rust is fun]
// Output:   RUST IS FUN  
// Output: a-b-c
// Output: heLLo
// Output: true true
// Output: Some(2)
// Output: abcabc
// Output: ["one", "two", "three"]
// Output: ["a", "b", "c"]
// Output: x-1
```

### Characters, Bytes and Indexing
You cannot index a string with `s[0]`, because a character can take several bytes. Choose how to walk the text:

```rust
fn main() {
    let s = "héllo";
    println!("{} {}", s.len(), s.chars().count());   // bytes, characters
    println!("{:?}", s.chars().nth(1));              // Some('é')
    println!("{:?}", s.char_indices().nth(2));       // (byte index, char)
    println!("{:?}", s.bytes().next());              // Some(104)
    println!("{}", &s[0..1]);                        // slice by BYTE range: must be on a boundary
    println!("{:?}", s.get(1..2));                   // None: inside the two bytes of é
    println!("{}", s.chars().rev().collect::<String>());
}
// Output: 6 5
// Output: Some('é')
// Output: Some((3, 'l'))
// Output: Some(104)
// Output: h
// Output: None
// Output: olléh
```

## Functions and Closures

### Functions
The last expression, with no semicolon, is the return value. `return` exits early.

```rust
fn add(a: i32, b: i32) -> i32 {
    a + b                       // no semicolon: this is the value
}

fn divide(a: f64, b: f64) -> Option<f64> {
    if b == 0.0 {
        return None;            // early return
    }
    Some(a / b)
}

fn log(msg: &str) {             // returns () when there is no ->
    println!("log: {msg}");
}

fn main() {
    println!("{}", add(2, 3));
    println!("{:?} {:?}", divide(1.0, 4.0), divide(1.0, 0.0));
    log("done");
}
// Output: 5
// Output: Some(0.25) None
// Output: log: done
```

Rust has no default arguments and no overloading: use `Option`, builder structs or different function names.

### Closures
A closure is an anonymous function that can capture its environment.

```rust
fn apply<F: Fn(i32) -> i32>(f: F, x: i32) -> i32 {
    f(x)
}

fn make_adder(n: i32) -> impl Fn(i32) -> i32 {
    move |x| x + n              // move: the closure owns n
}

fn main() {
    let double = |x| x * 2;
    let add = |a: i32, b: i32| -> i32 { a + b };
    println!("{} {}", double(4), add(1, 2));

    let factor = 3;
    println!("{}", apply(|x| x * factor, 5));   // borrows factor
    let add5 = make_adder(5);
    println!("{}", add5(10));

    let mut total = 0;
    let mut accumulate = |x| total += x;        // FnMut: needs `mut`
    accumulate(1);
    accumulate(2);
    println!("{total}");
}
// Output: 8 3
// Output: 15
// Output: 15
// Output: 3
```

| Trait | The closure | Can be called |
|---|---|---|
| `FnOnce` | consumes what it captured | once |
| `FnMut` | changes what it captured | many times, needs `&mut` |
| `Fn` | only reads what it captured | many times, even in parallel |

### Function Pointers and Returning Closures
```rust
fn square(x: i32) -> i32 { x * x }

fn main() {
    let f: fn(i32) -> i32 = square;          // a plain function pointer
    println!("{}", f(6));

    let ops: Vec<(&str, Box<dyn Fn(i32) -> i32>)> = vec![
        ("double", Box::new(|x| x * 2)),
        ("negate", Box::new(|x| -x)),
    ];
    for (name, op) in &ops {
        println!("{name}: {}", op(7));
    }
}
// Output: 36
// Output: double: 14
// Output: negate: -7
```

## Control Flow

### if and Expressions
`if`, `match` and blocks are expressions: they produce values.

```rust
fn main() {
    let n = 7;
    if n % 2 == 0 {
        println!("even");
    } else if n > 5 {
        println!("odd and big");
    } else {
        println!("odd");
    }

    let label = if n > 5 { "big" } else { "small" };   // both arms must have the same type
    println!("{label}");
}
// Output: odd and big
// Output: big
```

### Loops
```rust
fn main() {
    // loop: forever, until break. break can carry a value.
    let mut i = 0;
    let found = loop {
        i += 1;
        if i * i > 50 { break i; }
    };
    println!("{found}");

    // while
    let mut n = 3;
    while n > 0 {
        print!("{n} ");
        n -= 1;
    }
    println!();

    // for over a range and over collections
    for i in 0..3 { print!("{i} "); }        // 0 1 2
    for i in 0..=3 { print!("{i} "); }       // 0 1 2 3
    for i in (0..10).step_by(5) { print!("{i} "); }
    for i in (1..4).rev() { print!("{i} "); }
    println!();

    let names = ["a", "b", "c"];
    for (i, name) in names.iter().enumerate() {
        print!("{i}={name} ");
    }
    println!();

    // labels: break or continue an outer loop
    'outer: for x in 0..5 {
        for y in 0..5 {
            if x * y == 6 { println!("{x} {y}"); break 'outer; }
        }
    }
}
// Output: 8
// Output: 3 2 1 
// Output: 0 1 2 0 1 2 3 0 5 3 2 1 
// Output: 0=a 1=b 2=c 
// Output: 2 3
```

### match
`match` must cover every possible value (it is **exhaustive**), which is how the compiler catches a forgotten case.

```rust
fn describe(n: i32) -> &'static str {
    match n {
        0 => "zero",
        1 | 2 => "one or two",
        3..=9 => "a few",
        x if x < 0 => "negative",      // a guard
        _ => "many",                   // the catch-all
    }
}

fn main() {
    for n in [0, 2, 5, -4, 100] {
        println!("{n}: {}", describe(n));
    }

    let pair = (2, -2);
    match pair {
        (x, y) if x == y => println!("same"),
        (x, y) if x + y == 0 => println!("opposites"),
        (x, _) if x % 2 == 0 => println!("x is even"),
        _ => println!("other"),
    }

    let n = 15;
    match n {
        small @ 1..=9 => println!("small {small}"),
        big @ 10..=99 => println!("two digits {big}"),
        _ => println!("other"),
    }
}
// Output: 0: zero
// Output: 2: one or two
// Output: 5: a few
// Output: -4: negative
// Output: 100: many
// Output: opposites
// Output: two digits 15
```

### if let, let else and while let
```rust
fn parse_port(s: &str) -> Option<u16> {
    let Ok(p) = s.parse::<u16>() else {     // let else: the else branch must leave the function or loop
        return None;
    };
    Some(p)
}

fn main() {
    let config: Option<&str> = Some("8080");
    if let Some(text) = config {
        println!("got {text}");
    }
    println!("{:?} {:?}", parse_port("80"), parse_port("x"));

    let mut stack = vec![1, 2, 3];
    while let Some(top) = stack.pop() {
        print!("{top} ");
    }
    println!();

    let value = Some(5);
    println!("{}", matches!(value, Some(n) if n > 3));   // matches! gives a bool
}
// Output: got 8080
// Output: Some(80) None
// Output: 3 2 1 
// Output: true
```

## Ownership, Borrowing and Lifetimes

### Ownership and Moves
Assigning or passing a value that owns heap data **moves** it: the old name can no longer be used. Simple fixed-size types (`i32`, `bool`, `char`, `f64`, tuples of them) are `Copy` and are copied instead.

```rust
fn main() {
    let s1 = String::from("hi");
    let s2 = s1;                 // s1 is moved into s2
    let s3 = s2.clone();         // an explicit deep copy
    println!("{s2} {s3}");

    let a = 5;
    let b = a;                   // i32 is Copy: both stay usable
    println!("{a} {b}");
}
// Output: hi hi
// Output: 5 5
```

```rust compile_fail
fn main() {
    let s1 = String::from("hi");
    let s2 = s1;
    println!("{s1}");            // error[E0382]: borrow of moved value: `s1`
}
```

Passing a value to a function moves it too. Give ownership back by returning it, or **borrow** instead:

```rust
fn consume(s: String) -> usize { s.len() }                 // takes ownership; s is dropped at the end
fn length(s: &str) -> usize { s.len() }                    // only borrows
fn shout(s: &mut String) { s.push('!'); }                  // borrows mutably

fn main() {
    let mut s = String::from("hello");
    println!("{}", length(&s));
    shout(&mut s);
    println!("{s}");
    println!("{}", consume(s));   // s is moved here and cannot be used afterwards
}
// Output: 5
// Output: hello!
// Output: 6
```

### The Borrowing Rules
At any moment you may have **either** any number of shared references (`&T`) **or** one mutable reference (`&mut T`), and every reference must be valid for as long as it is used.

```rust compile_fail
fn main() {
    let mut s = String::from("a");
    let r1 = &s;
    let r2 = &mut s;             // error[E0502]: cannot borrow `s` as mutable because it is also borrowed as immutable
    println!("{r1} {r2}");
}
```

```rust compile_fail
fn main() {
    let mut s = String::from("a");
    let r1 = &mut s;
    let r2 = &mut s;             // error[E0499]: cannot borrow `s` as mutable more than once at a time
    r1.push('x');
    r2.push('y');
}
```

A reference's life ends at its **last use**, not at the end of the block, so this works:

```rust
fn main() {
    let mut s = String::from("a");
    let r1 = &s;
    println!("{r1}");            // last use of r1
    let r2 = &mut s;             // fine: r1 is no longer used
    r2.push('b');
    println!("{s}");
}
// Output: a
// Output: ab
```

### Drop: Cleanup at the End of Scope
Values are dropped in **reverse order of creation** when they go out of scope. Implement `Drop` to run your own cleanup (closing a file, releasing a lock).

```rust
struct Noisy(&'static str);

impl Drop for Noisy {
    fn drop(&mut self) {
        println!("drop {}", self.0);
    }
}

fn main() {
    let _a = Noisy("a");
    let _b = Noisy("b");
    {
        let _c = Noisy("c");
        println!("inner");
    }
    drop(_a);                    // drop early, by hand
    println!("end");
}
// Output: inner
// Output: drop c
// Output: drop a
// Output: end
// Output: drop b
```

### Lifetimes
A lifetime says how long a reference is valid. Most of the time the compiler works them out (**lifetime elision**). You write them when a function returns a reference and there is more than one input reference to choose from, or when a struct holds a reference.

```rust
// The result lives no longer than the shorter of the two inputs.
fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

struct Excerpt<'a> {
    part: &'a str,               // the struct cannot outlive the text it borrows
}

impl<'a> Excerpt<'a> {
    fn first_word(&self) -> &str {          // elided: tied to &self
        self.part.split(' ').next().unwrap_or("")
    }
}

fn main() {
    let a = String::from("longer one");
    let result;
    {
        let b = String::from("short");
        result = longest(a.as_str(), b.as_str());
        println!("{result}");
    }
    let text = String::from("Call me Ishmael. Some years ago...");
    let e = Excerpt { part: &text[..15] };
    println!("{}", e.first_word());
}
// Output: longer one
// Output: Call
```

```rust compile_fail
fn dangle() -> &String {         // error[E0106]: missing lifetime specifier
    let s = String::from("x");
    &s                           // s is dropped here: this reference would dangle
}
fn main() { dangle(); }
```

`'static` means "valid for the whole program": string literals are `&'static str`. A type bound `T: 'static` means "contains no borrowed data that could expire".

## Structs, Enums and Pattern Matching

### Structs
```rust
#[derive(Debug, Clone, PartialEq, Default)]
struct User {
    name: String,
    age: u32,
    active: bool,
}

struct Point(i32, i32);          // a tuple struct
struct Marker;                   // a unit struct

impl User {
    fn new(name: &str, age: u32) -> Self {      // an associated function: called User::new(...)
        Self { name: name.to_string(), age, active: true }   // field init shorthand: age
    }
    fn birthday(&mut self) { self.age += 1; }    // &mut self: changes the value
    fn greeting(&self) -> String { format!("Hi, {}", self.name) }   // &self: reads it
    fn into_name(self) -> String { self.name }   // self: consumes it
}

fn main() {
    let mut u = User::new("Ada", 36);
    u.birthday();
    println!("{} {}", u.greeting(), u.age);

    let v = User { name: "Bob".to_string(), ..u.clone() };   // struct update syntax
    println!("{:?}", v);
    println!("{}", u == v);
    println!("{:?}", User::default());

    let p = Point(3, 4);
    println!("{} {}", p.0, p.1);
    let _m = Marker;
    println!("{}", u.into_name());
}
// Output: Hi, Ada 37
// Output: User { name: "Bob", age: 37, active: true }
// Output: false
// Output: User { name: "", age: 0, active: false }
// Output: 3 4
// Output: Ada
```

### Enums
Each variant can hold different data. This is how Rust models "one of several things".

```rust
#[derive(Debug)]
enum Shape {
    Circle(f64),                        // one value
    Rect { w: f64, h: f64 },            // named fields
    Empty,                              // nothing
}

impl Shape {
    fn area(&self) -> f64 {
        match self {
            Shape::Circle(r) => std::f64::consts::PI * r * r,
            Shape::Rect { w, h } => w * h,
            Shape::Empty => 0.0,
        }
    }
}

fn main() {
    let shapes = [Shape::Circle(1.0), Shape::Rect { w: 2.0, h: 3.0 }, Shape::Empty];
    for s in &shapes {
        println!("{:?} -> {:.2}", s, s.area());
    }
}
// Output: Circle(1.0) -> 3.14
// Output: Rect { w: 2.0, h: 3.0 } -> 6.00
// Output: Empty -> 0.00
```

### Option
`Option<T>` is `Some(T)` or `None`. It replaces null.

```rust
fn main() {
    let name: Option<&str> = Some("ada");
    let none: Option<&str> = None;

    println!("{}", name.unwrap_or("nobody"));
    println!("{}", none.unwrap_or("nobody"));
    println!("{:?}", name.map(|n| n.len()));
    println!("{:?}", name.and_then(|n| n.chars().next()));
    println!("{:?}", none.or(Some("fallback")));
    println!("{:?}", name.filter(|n| n.len() > 5));
    println!("{}", name.is_some_and(|n| n.starts_with('a')));
    println!("{:?}", name.ok_or("missing"));          // turn into a Result
    println!("{}", none.unwrap_or_default().len());

    let mut slot = Some(3);
    let taken = slot.take();                            // leaves None behind
    println!("{:?} {:?}", taken, slot);
}
// Output: ada
// Output: nobody
// Output: Some(3)
// Output: Some('a')
// Output: Some("fallback")
// Output: None
// Output: true
// Output: Ok("ada")
// Output: 0
// Output: Some(3) None
```

### Patterns
```rust
struct Point { x: i32, y: i32 }

fn main() {
    let p = Point { x: 0, y: 7 };
    match p {
        Point { x: 0, y } => println!("on the y axis at {y}"),
        Point { x, y: 0 } => println!("on the x axis at {x}"),
        Point { x, y } => println!("at {x},{y}"),
    }

    let nested = Some(Some(4));
    if let Some(Some(n)) = nested { println!("{n}"); }

    let v = [1, 2, 3, 4, 5];
    match v {
        [first, .., last] => println!("{first}..{last}"),
    }
    match &v[..] {
        [] => println!("empty"),
        [one] => println!("one {one}"),
        [head, tail @ ..] => println!("{head} then {} more", tail.len()),
    }

    let r = &Some(String::from("x"));
    if let Some(s) = r { println!("{s}"); }       // binds a reference: no move
}
// Output: on the y axis at 7
// Output: 4
// Output: 1..5
// Output: 1 then 4 more
// Output: x
```

Let chains (`if let Some(x) = a && x > 3 && let Some(y) = b`) are stable from Rust 1.88 in edition 2024:

```rust since=1.88 edition=2024
fn main() {
    let a = Some(5);
    let b = Some("x");
    if let Some(n) = a && n > 3 && let Some(s) = b {
        println!("{n} {s}");
    }
}
// Output: 5 x
```

## Traits and Generics

### Traits
A trait is a set of methods a type can implement. It can supply **default** methods.

```rust
trait Speak {
    fn name(&self) -> String;
    fn speak(&self) -> String {                   // a default, which an impl may override
        format!("{} makes a sound", self.name())
    }
}

struct Dog;
struct Cat;

impl Speak for Dog {
    fn name(&self) -> String { "Dog".into() }
    fn speak(&self) -> String { "Woof".into() }
}
impl Speak for Cat {
    fn name(&self) -> String { "Cat".into() }
}

fn main() {
    println!("{}", Dog.speak());
    println!("{}", Cat.speak());
}
// Output: Woof
// Output: Cat makes a sound
```

### Generics and Trait Bounds
```rust
use std::fmt::Display;

fn largest<T: PartialOrd + Copy>(items: &[T]) -> T {
    let mut max = items[0];
    for &i in items { if i > max { max = i; } }
    max
}

// A where clause keeps long bounds readable.
fn show_pair<A, B>(a: A, b: B) -> String
where
    A: Display,
    B: Display + Clone,
{
    format!("{a} & {b}")
}

struct Wrapper<T> { value: T }

impl<T: Display> Wrapper<T> {
    fn show(&self) -> String { format!("[{}]", self.value) }
}

fn main() {
    println!("{} {} {}", largest(&[3, 9, 2]), largest(&[1.5, 0.2]), largest(&['a', 'z', 'q']));
    println!("{}", show_pair(1, "two"));
    println!("{}", Wrapper { value: 3.5 }.show());
}
// Output: 9 1.5 z
// Output: 1 & two
// Output: [3.5]
```

### impl Trait and dyn Trait
```rust
trait Shape { fn area(&self) -> f64; }
struct Sq(f64);
struct Circle(f64);
impl Shape for Sq { fn area(&self) -> f64 { self.0 * self.0 } }
impl Shape for Circle { fn area(&self) -> f64 { 3.0 * self.0 * self.0 } }

// Static dispatch: the compiler makes one copy for each concrete type. Fast, one type at a time.
fn print_area(s: &impl Shape) { println!("{}", s.area()); }
fn make() -> impl Shape { Sq(2.0) }

// Dynamic dispatch: a pointer plus a method table. One list can hold different types.
fn total(shapes: &[Box<dyn Shape>]) -> f64 {
    shapes.iter().map(|s| s.area()).sum()
}

fn main() {
    print_area(&Sq(3.0));
    println!("{}", make().area());
    let list: Vec<Box<dyn Shape>> = vec![Box::new(Sq(1.0)), Box::new(Circle(1.0))];
    println!("{}", total(&list));
}
// Output: 9
// Output: 4
// Output: 4
```

| | `impl Trait` / generics | `dyn Trait` |
|---|---|---|
| Dispatch | static (at compile time) | dynamic (at run time) |
| Speed | fastest, can be inlined | one pointer jump |
| Binary size | grows with each type | small |
| Mixed types in one collection | no | yes |

### Associated Types and Implementing Iterator
```rust
struct Counter { n: u32 }

impl Iterator for Counter {
    type Item = u32;                         // an associated type
    fn next(&mut self) -> Option<u32> {
        if self.n < 5 { self.n += 1; Some(self.n) } else { None }
    }
}

fn main() {
    let c = Counter { n: 0 };
    let v: Vec<u32> = c.zip(Counter { n: 2 }).map(|(a, b)| a * b).collect();
    println!("{:?}", v);                      // every Iterator method comes for free
}
// Output: [3, 8, 15]
```

### Common Standard Traits
```rust
use std::fmt;
use std::ops::Add;

#[derive(Debug, Clone, Copy, PartialEq, PartialOrd, Default)]
struct V2 { x: f64, y: f64 }

impl fmt::Display for V2 {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "({}, {})", self.x, self.y)
    }
}

impl Add for V2 {                            // operator overloading
    type Output = V2;
    fn add(self, o: V2) -> V2 { V2 { x: self.x + o.x, y: self.y + o.y } }
}

struct Celsius(f64);
struct Fahrenheit(f64);
impl From<Celsius> for Fahrenheit {          // From gives you Into for free
    fn from(c: Celsius) -> Self { Fahrenheit(c.0 * 9.0 / 5.0 + 32.0) }
}

fn main() {
    let a = V2 { x: 1.0, y: 2.0 };
    let b = V2 { x: 0.5, y: 0.5 };
    println!("{}", a + b);
    println!("{:?} {}", V2::default(), a > b);
    let f: Fahrenheit = Celsius(100.0).into();
    println!("{}", f.0);
    println!("{}", a.to_string().len());       // Display gives you to_string()
}
// Output: (1.5, 2.5)
// Output: V2 { x: 0.0, y: 0.0 } true
// Output: 212
// Output: 6
```

| Trait | Gives you | `derive`? |
|---|---|---|
| `Debug` | `{:?}` printing | yes |
| `Display` | `{}` printing, `to_string()` | no: write it by hand |
| `Clone` / `Copy` | `.clone()` / implicit copies | yes |
| `PartialEq` / `Eq` | `==`, `!=` | yes |
| `PartialOrd` / `Ord` | `<`, `>`, sorting, `max` | yes |
| `Hash` | use as a `HashMap` key | yes |
| `Default` | `Default::default()` | yes |
| `From` / `Into` | conversions | no |
| `Iterator` | all the iterator methods | no |
| `Drop` | cleanup code | no |
| `Send` / `Sync` | safe to move or share across threads | automatic |

## Collections

### Vec
```rust
fn main() {
    let mut v = vec![3, 1, 2];
    v.push(4);
    v.insert(1, 10);                 // at an index
    println!("{:?} {}", v, v.len());
    println!("{:?}", v.pop());                       // pop removes and returns the last item
    v.remove(0);
    v.extend([7, 8]);
    println!("{:?}", v);

    v.sort();
    println!("{:?} {:?}", v, v.binary_search(&8));     // Ok(index) when found
    v.sort_by(|a, b| b.cmp(a));                         // descending
    v.retain(|&x| x != 7);
    println!("{:?} {}", v, v.contains(&10));
    v.dedup();                       // removes CONSECUTIVE duplicates
    v.truncate(2);
    println!("{:?} {:?} {:?}", v, v.first(), v.last());

    let mut w = Vec::with_capacity(100);                // avoids regrowing
    w.push(1);
    println!("{} {}", w.len(), w.capacity() >= 100);

    let words = vec!["b", "a"];
    let mut sorted = words.clone();
    sorted.sort_by_key(|s| s.to_string());
    println!("{:?} {:?}", sorted, [1, 2, 3, 4, 5].chunks(2).collect::<Vec<_>>());
    println!("{:?}", [1, 2, 3, 4].windows(2).map(|p| p[0] + p[1]).collect::<Vec<_>>());
    let (left, right) = [1, 2, 3, 4].split_at(1);
    println!("{:?} {:?}", left, right);
}
// Output: [3, 10, 1, 2, 4] 5
// Output: Some(4)
// Output: [10, 1, 2, 7, 8]
// Output: [1, 2, 7, 8, 10] Ok(3)
// Output: [10, 8, 2, 1] true
// Output: [10, 8] Some(10) Some(8)
// Output: 1 true
// Output: ["a", "b"] [[1, 2], [3, 4], [5]]
// Output: [3, 5, 7]
// Output: [1] [2, 3, 4]
```

### HashMap and HashSet
Iteration order of a `HashMap` or `HashSet` is **not** defined and changes between runs: sort first if the order matters.

```rust
use std::collections::{HashMap, HashSet};

fn main() {
    let mut scores: HashMap<String, i32> = HashMap::new();
    scores.insert("ada".to_string(), 90);
    scores.insert("bob".to_string(), 70);
    println!("{:?} {:?}", scores.get("ada"), scores.get("zed"));
    println!("{}", scores["bob"]);                      // panics if the key is missing
    scores.entry("cy".to_string()).or_insert(50);       // insert only if absent
    *scores.entry("ada".to_string()).or_insert(0) += 5; // update in place
    scores.remove("bob");
    println!("{} {}", scores.len(), scores.contains_key("bob"));

    let mut keys: Vec<_> = scores.keys().collect();
    keys.sort();
    println!("{:?}", keys);

    // Count words
    let mut count: HashMap<&str, usize> = HashMap::new();
    for w in "a b a c a b".split(' ') {
        *count.entry(w).or_default() += 1;
    }
    let mut pairs: Vec<_> = count.into_iter().collect();
    pairs.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(b.0)));
    println!("{:?}", pairs);

    let a: HashSet<i32> = [1, 2, 3].into_iter().collect();
    let b: HashSet<i32> = [2, 3, 4].into_iter().collect();
    let mut both: Vec<_> = a.intersection(&b).copied().collect();
    both.sort();
    let mut all: Vec<_> = a.union(&b).copied().collect();
    all.sort();
    println!("{:?} {:?} {}", both, all, a.contains(&1));
}
// Output: Some(90) None
// Output: 70
// Output: 2 false
// Output: ["ada", "cy"]
// Output: [("a", 3), ("b", 2), ("c", 1)]
// Output: [2, 3] [1, 2, 3, 4] true
```


### BTreeMap, VecDeque and BinaryHeap
```rust
use std::collections::{BTreeMap, BinaryHeap, VecDeque};
use std::cmp::Reverse;

fn main() {
    // BTreeMap keeps its keys sorted
    let mut m = BTreeMap::new();
    m.insert(3, "c");
    m.insert(1, "a");
    m.insert(2, "b");
    println!("{:?}", m);
    println!("{:?}", m.range(2..).collect::<Vec<_>>());
    println!("{:?} {:?}", m.first_key_value(), m.last_key_value());

    // VecDeque: fast at both ends (a queue)
    let mut q = VecDeque::new();
    q.push_back(1);
    q.push_back(2);
    q.push_front(0);
    println!("{:?} {:?} {:?}", q.pop_front(), q.pop_back(), q);

    // BinaryHeap: a max-heap. Wrap items in Reverse for a min-heap.
    let mut heap = BinaryHeap::from([5, 1, 8, 3]);
    println!("{:?} {:?}", heap.pop(), heap.peek());
    let mut min = BinaryHeap::new();
    for x in [5, 1, 8] { min.push(Reverse(x)); }
    println!("{:?}", min.pop().map(|Reverse(x)| x));
}
// Output: {1: "a", 2: "b", 3: "c"}
// Output: [(2, "b"), (3, "c")]
// Output: Some((1, "a")) Some((3, "c"))
// Output: Some(0) Some(2) [1]
// Output: Some(8) Some(5)
// Output: Some(1)
```

| Need | Use |
|---|---|
| A growable list | `Vec<T>` |
| Look up by key, order does not matter | `HashMap<K, V>` |
| Look up by key, keep keys sorted, or range queries | `BTreeMap<K, V>` |
| Unique items | `HashSet<T>` / `BTreeSet<T>` |
| A queue (first in, first out) | `VecDeque<T>` |
| Always take the biggest (or smallest) next | `BinaryHeap<T>` |
| Text | `String` |

## Iterators

Iterators are **lazy**: nothing happens until something consumes them (`collect`, `sum`, a `for` loop). The compiler turns chains into the same machine code as a hand-written loop.

### The Three Ways to Iterate
| Call | Items are | The collection afterwards |
|---|---|---|
| `.iter()` | `&T` (shared references) | still there |
| `.iter_mut()` | `&mut T` | still there, changed |
| `.into_iter()` | `T` (owned values) | consumed |

`for x in &v`, `for x in &mut v` and `for x in v` call these three for you.

### Adapters and Consumers
```rust
fn main() {
    let v = vec![1, 2, 3, 4, 5, 6];

    let evens: Vec<i32> = v.iter().filter(|&&x| x % 2 == 0).cloned().collect();
    let squares: Vec<i32> = v.iter().map(|x| x * x).collect();
    println!("{:?} {:?}", evens, squares);
    println!("{} {}", v.iter().sum::<i32>(), v.iter().product::<i32>());
    println!("{:?} {:?}", v.iter().max(), v.iter().min_by_key(|&&x| (x - 4).abs()));
    println!("{} {}", v.iter().any(|&x| x > 5), v.iter().all(|&x| x > 1));
    println!("{:?} {:?}", v.iter().find(|&&x| x > 3), v.iter().position(|&x| x == 3));
    println!("{}", v.iter().fold(String::new(), |acc, x| format!("{acc}{x}")));
    println!("{:?}", v.iter().skip(1).take(3).collect::<Vec<_>>());
    println!("{:?}", v.iter().take_while(|&&x| x < 4).collect::<Vec<_>>());
    println!("{:?}", v.iter().rev().step_by(2).collect::<Vec<_>>());
    println!("{:?}", v.iter().zip("abc".chars()).collect::<Vec<_>>());
    println!("{:?}", v.iter().enumerate().filter(|(i, _)| i % 3 == 0).map(|(_, x)| x).collect::<Vec<_>>());
    println!("{:?}", [[1, 2], [3, 4]].iter().flatten().collect::<Vec<_>>());
    println!("{:?}", ["1", "x", "3"].iter().filter_map(|s| s.parse::<i32>().ok()).collect::<Vec<_>>());
    println!("{:?}", (1..4).flat_map(|n| (0..n).map(move |k| n * 10 + k)).collect::<Vec<_>>());
    println!("{:?}", v.iter().chain([7, 8].iter()).count());
    let (small, big): (Vec<i32>, Vec<i32>) = v.iter().partition(|&&x| x < 4);
    println!("{:?} {:?}", small, big);
    let (a, b): (Vec<i32>, Vec<char>) = vec![(1, 'x'), (2, 'y')].into_iter().unzip();
    println!("{:?} {:?}", a, b);
    println!("{:?}", v.iter().copied().reduce(|a, b| a.max(b)));
    let mut it = v.iter().peekable();
    println!("{:?}", it.peek());               // look at the next item without consuming it
    println!("{:?}", it.next());
    println!("{:?}", v.iter().last());
}
// Output: [2, 4, 6] [1, 4, 9, 16, 25, 36]
// Output: 21 720
// Output: Some(6) Some(4)
// Output: true false
// Output: Some(4) Some(2)
// Output: 123456
// Output: [2, 3, 4]
// Output: [1, 2, 3]
// Output: [6, 4, 2]
// Output: [(1, 'a'), (2, 'b'), (3, 'c')]
// Output: [1, 4]
// Output: [1, 2, 3, 4]
// Output: [1, 3]
// Output: [10, 20, 21, 30, 31, 32]
// Output: 8
// Output: [1, 2, 3] [4, 5, 6]
// Output: [1, 2] ['x', 'y']
// Output: Some(6)
// Output: Some(1)
// Output: Some(1)
// Output: Some(6)
```

### Collecting Into Different Types
`collect` builds whatever type you ask for: annotate the result or use the "turbofish" `::<T>`.

```rust
use std::collections::{HashMap, HashSet};

fn main() {
    let s: String = vec!['a', 'b', 'c'].into_iter().collect();
    let set: HashSet<i32> = [1, 2, 2, 3].into_iter().collect();
    let m: HashMap<&str, usize> = ["aa", "b"].iter().map(|w| (*w, w.len())).collect();
    println!("{s} {} {}", set.len(), m["aa"]);

    // A Vec of Results becomes a Result of a Vec: the first Err stops it
    let good: Result<Vec<i32>, _> = ["1", "2"].iter().map(|s| s.parse::<i32>()).collect();
    let bad: Result<Vec<i32>, _> = ["1", "x"].iter().map(|s| s.parse::<i32>()).collect();
    println!("{:?} {}", good, bad.is_err());

    // The same for Options
    let all: Option<Vec<i32>> = [Some(1), Some(2)].into_iter().collect();
    println!("{:?}", all);

    let words = vec!["a", "b", "c"];
    println!("{}", words.iter().map(|s| s.to_uppercase()).collect::<Vec<_>>().join("-"));
}
// Output: abc 3 2
// Output: Ok([1, 2]) true
// Output: Some([1, 2])
// Output: A-B-C
```

### Changing Items In Place
```rust
fn main() {
    let mut v = vec![1, 2, 3];
    for x in v.iter_mut() { *x *= 10; }
    v.iter_mut().for_each(|x| *x += 1);
    println!("{:?}", v);

    let mut grid = vec![vec![0; 3]; 2];
    for (r, row) in grid.iter_mut().enumerate() {
        for (c, cell) in row.iter_mut().enumerate() { *cell = r * 3 + c; }
    }
    println!("{:?}", grid);
    v.drain(..1);                       // remove a range and iterate over it
    println!("{:?}", v);
}
// Output: [11, 21, 31]
// Output: [[0, 1, 2], [3, 4, 5]]
// Output: [21, 31]
```

## Error Handling

Rust has no exceptions. Recoverable errors are values of the type `Result<T, E>`; unrecoverable bugs are `panic!`s.

### Result and the ? Operator
`?` returns the error to the caller if there is one, and unwraps the success value if not. It also converts the error with `From`.

```rust
use std::fmt;
use std::num::ParseIntError;

#[derive(Debug)]
enum AppError {
    Parse(ParseIntError),
    Negative(i64),
}

impl fmt::Display for AppError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            AppError::Parse(e) => write!(f, "not a number: {e}"),
            AppError::Negative(n) => write!(f, "negative number: {n}"),
        }
    }
}

impl std::error::Error for AppError {}

impl From<ParseIntError> for AppError {
    fn from(e: ParseIntError) -> Self { AppError::Parse(e) }
}

fn parse_positive(s: &str) -> Result<i64, AppError> {
    let n: i64 = s.trim().parse()?;           // a ParseIntError becomes an AppError
    if n < 0 {
        return Err(AppError::Negative(n));
    }
    Ok(n)
}

fn main() {
    for s in ["42", "-5", "x"] {
        match parse_positive(s) {
            Ok(n) => println!("ok {n}"),
            Err(e) => println!("error: {e}"),
        }
    }
}
// Output: ok 42
// Output: error: negative number: -5
// Output: error: not a number: invalid digit found in string
```

### Result and Option Methods
```rust
fn main() {
    let ok: Result<i32, String> = Ok(3);
    let err: Result<i32, String> = Err("bad".to_string());

    println!("{} {}", ok.is_ok(), err.is_err());
    println!("{:?}", ok.clone().map(|n| n * 2));
    println!("{:?}", err.clone().map_err(|e| e.len()));
    println!("{:?}", ok.clone().and_then(|n| if n > 5 { Ok(n) } else { Err("small".to_string()) }));
    println!("{} {}", err.clone().unwrap_or(0), err.clone().unwrap_or_else(|e| e.len() as i32));
    println!("{:?} {:?}", ok.clone().ok(), err.clone().err());
    println!("{:?}", "7".parse::<i32>().map_err(|e| e.to_string()));
}
// Output: true true
// Output: Ok(6)
// Output: Err(3)
// Output: Err("small")
// Output: 0 3
// Output: Some(3) Some("bad")
// Output: Ok(7)
```

### Box&lt;dyn Error&gt; and main Returning Result
For applications, `Box<dyn Error>` accepts any error type, and `main` may return a `Result`: an `Err` prints the error and exits with code 1.

```rust
use std::error::Error;

fn run(input: &str) -> Result<i32, Box<dyn Error>> {
    let n: i32 = input.parse()?;              // ParseIntError converts into Box<dyn Error>
    if n == 0 {
        return Err("zero is not allowed".into());   // so does a &str
    }
    Ok(100 / n)
}

fn main() -> Result<(), Box<dyn Error>> {
    println!("{}", run("4")?);
    println!("{:?}", run("0").map_err(|e| e.to_string()));
    println!("{:?}", run("x").map_err(|e| e.to_string()));
    Ok(())
}
// Output: 25
// Output: Err("zero is not allowed")
// Output: Err("invalid digit found in string")
```

### Option with ?
`?` works on `Option` in a function that returns `Option`.

```rust
fn first_even_square(v: &[i32]) -> Option<i32> {
    let n = v.iter().find(|&&x| x % 2 == 0)?;     // returns None early if there is none
    Some(n * n)
}

fn main() {
    println!("{:?} {:?}", first_even_square(&[1, 3, 4]), first_even_square(&[1, 3]));
}
// Output: Some(16) None
```

### panic, unwrap and expect
`panic!` stops the thread with a message and unwinds. `unwrap()` and `expect("why")` panic on `None` or `Err`. Use them in tests, examples and when a failure really is a bug, not for expected failures.

```rust no_run
fn main() {
    let v: Vec<i32> = Vec::new();
    // v[0];                                   // panics: index out of bounds
    // None::<i32>.unwrap();                   // panics: called `Option::unwrap()` on a `None` value
    // "x".parse::<i32>().expect("need a number"); // panics with your message
    let x: Option<i32> = v.first().copied();
    println!("{:?}", x);                       // prefer get/first and handle None
    // assert!(v.len() > 0, "need at least one item");
    // unreachable!(), todo!(), unimplemented!()   // other ways to panic on purpose
}
```

### The thiserror and anyhow Crates
Most projects use these two instead of writing the boilerplate above. Use `thiserror` in libraries (typed errors) and `anyhow` in applications (any error, with context).

```rust ignore
// Cargo.toml: thiserror = "2", anyhow = "1"
use anyhow::{Context, Result};
use thiserror::Error;

#[derive(Error, Debug)]
enum ConfigError {
    #[error("missing key {0}")]
    Missing(String),
    #[error("invalid port: {0}")]
    BadPort(#[from] std::num::ParseIntError),   // From is written for you
}

fn load(path: &str) -> Result<String> {
    let text = std::fs::read_to_string(path)
        .with_context(|| format!("reading {path}"))?;   // adds a line to the error chain
    Ok(text)
}
```

## Smart Pointers

### Box
A `Box<T>` puts a value on the heap. Use it for recursive types, for large values you want to move cheaply, and for trait objects.

```rust
#[derive(Debug)]
enum List {
    Cons(i32, Box<List>),     // without the Box the type would have infinite size
    Nil,
}
use List::{Cons, Nil};

fn sum(l: &List) -> i32 {
    match l {
        Cons(v, rest) => v + sum(rest),
        Nil => 0,
    }
}

fn main() {
    let list = Cons(1, Box::new(Cons(2, Box::new(Cons(3, Box::new(Nil))))));
    println!("{}", sum(&list));
    let b = Box::new(5);
    println!("{}", *b + 1);   // * follows the pointer
}
// Output: 6
// Output: 6
```

### Rc and RefCell
`Rc<T>` is a reference-counted pointer: several owners share one value (single thread). `RefCell<T>` lets you change a value through a shared reference, with the borrowing rules checked **at run time** (a broken rule panics). They are usually used together.

```rust
use std::cell::{Cell, RefCell};
use std::rc::{Rc, Weak};

#[derive(Debug)]
struct Node {
    name: String,
    children: RefCell<Vec<Rc<Node>>>,
    parent: RefCell<Weak<Node>>,          // Weak does not keep the parent alive: no cycle
}

fn main() {
    let shared = Rc::new(RefCell::new(vec![1, 2]));
    let a = Rc::clone(&shared);           // a new owner; nothing is copied
    let b = Rc::clone(&shared);
    a.borrow_mut().push(3);
    b.borrow_mut().push(4);
    println!("{:?} owners={}", shared.borrow(), Rc::strong_count(&shared));

    let leaf = Rc::new(Node { name: "leaf".into(), children: RefCell::new(vec![]), parent: RefCell::new(Weak::new()) });
    let branch = Rc::new(Node { name: "branch".into(), children: RefCell::new(vec![Rc::clone(&leaf)]), parent: RefCell::new(Weak::new()) });
    *leaf.parent.borrow_mut() = Rc::downgrade(&branch);
    println!("{:?}", leaf.parent.borrow().upgrade().map(|p| p.name.clone()));
    println!("{} {}", Rc::strong_count(&leaf), Rc::weak_count(&branch));

    let c = Cell::new(5);                 // Cell: copy a value in and out, for Copy types
    c.set(c.get() + 1);
    println!("{}", c.get());
}
// Output: [1, 2, 3, 4] owners=3
// Output: Some("branch")
// Output: 2 1
// Output: 6
```

| Type | Owners | Change through `&`? | Checked | Threads |
|---|---|---|---|---|
| `Box<T>` | one | no | compile time | if `T` is |
| `Rc<T>` | many | no | compile time | no (use `Arc`) |
| `Arc<T>` | many | no | compile time | yes |
| `Cell<T>` | one | yes (copy in and out) | n/a | no |
| `RefCell<T>` | one | yes | **run time** | no |
| `Mutex<T>` | one | yes | run time (blocks) | yes |

## Modules and Visibility

A module groups items and decides what is public. Everything is **private to its module** unless marked `pub`.

```rust
mod shapes {
    pub struct Circle {
        pub r: f64,
        id: u32,                              // private field
    }

    impl Circle {
        pub fn new(r: f64) -> Self { Circle { r, id: next_id() } }
        pub fn id(&self) -> u32 { self.id }
    }

    fn next_id() -> u32 { 7 }                 // private function

    pub mod util {
        pub fn double(x: f64) -> f64 { x * 2.0 }
        pub(crate) fn helper() -> &'static str { "inside the crate only" }
        pub(super) fn parent_only() {}        // visible to `shapes` only
    }
}

use shapes::util::{self, double};

fn main() {
    let c = shapes::Circle::new(1.5);
    println!("{} {} {}", c.r, c.id(), double(c.r));
    println!("{}", util::helper());
    // c.id;                                  // error: field `id` is private
}
// Output: 1.5 7 3
// Output: inside the crate only
```

```text
src/
├── main.rs        mod config;  mod net;       declares two modules
├── config.rs      the module `config`
└── net/
    ├── mod.rs     the module `net` (or write src/net.rs instead)
    └── client.rs  declared inside net as `pub mod client;`
```

| Path | Means |
|---|---|
| `crate::a::b` | from the root of this crate |
| `self::b` | from the current module |
| `super::b` | from the parent module |
| `use a::b as c;` | bring it in under another name |
| `use a::{b, c::d};` | several at once |
| `use a::*;` | everything public (tests and preludes only) |
| `pub use a::b;` | re-export it as part of your own API |

## Concurrency

Rust's ownership rules extend across threads: code that could cause a data race **does not compile**. Two marker traits do the checking: `Send` (a value can move to another thread) and `Sync` (a value can be shared by reference between threads). Most types have both automatically; `Rc` and `RefCell` have neither.

### Threads
```rust
use std::thread;

fn main() {
    let data = vec![1, 2, 3];
    let handle = thread::spawn(move || {          // move: the thread owns data
        data.iter().sum::<i32>()
    });
    let total = handle.join().unwrap();           // wait for it and take its result
    println!("{total}");

    let handles: Vec<_> = (0..3)
        .map(|i| thread::spawn(move || i * 10))
        .collect();
    let results: Vec<i32> = handles.into_iter().map(|h| h.join().unwrap()).collect();
    println!("{:?}", results);
}
// Output: 6
// Output: [0, 10, 20]
```

### Scoped Threads
`thread::scope` lets threads **borrow** local data, because the scope waits for them all before it returns. No `move`, no `Arc`.

```rust
use std::thread;

fn main() {
    let numbers = vec![1, 2, 3, 4, 5, 6];
    let (left, right) = numbers.split_at(3);
    let (a, b) = thread::scope(|s| {
        let h1 = s.spawn(|| left.iter().sum::<i32>());
        let h2 = s.spawn(|| right.iter().sum::<i32>());
        (h1.join().unwrap(), h2.join().unwrap())
    });
    println!("{a} {b}");
}
// Output: 6 15
```

### Channels
`mpsc` means multiple producers, single consumer. Sending a value moves it to the receiver.

```rust
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    for id in 0..3 {
        let tx = tx.clone();                       // one sender per producer
        thread::spawn(move || {
            tx.send(id * 100).unwrap();
        });
    }
    drop(tx);                                      // close the original so the loop below can end

    let mut got: Vec<i32> = rx.iter().collect();   // ends when every sender is gone
    got.sort();                                    // threads finish in any order
    println!("{:?}", got);
}
// Output: [0, 100, 200]
```

### Shared State: Arc and Mutex
`Arc<T>` is a thread-safe `Rc`. `Mutex<T>` allows one thread at a time to change the data inside; the lock is released when the guard goes out of scope.

```rust
use std::sync::{Arc, Mutex, RwLock};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::thread;

fn main() {
    let counter = Arc::new(Mutex::new(0));
    let mut handles = vec![];
    for _ in 0..8 {
        let counter = Arc::clone(&counter);
        handles.push(thread::spawn(move || {
            for _ in 0..1000 {
                *counter.lock().unwrap() += 1;     // lock, change, unlock at the end of the statement
            }
        }));
    }
    for h in handles { h.join().unwrap(); }
    println!("{}", *counter.lock().unwrap());

    // RwLock: many readers or one writer
    let config = Arc::new(RwLock::new(String::from("v1")));
    *config.write().unwrap() = String::from("v2");
    println!("{}", config.read().unwrap());

    // Atomics: lock-free counters and flags for simple values
    let hits = Arc::new(AtomicUsize::new(0));
    let hs: Vec<_> = (0..4).map(|_| {
        let hits = Arc::clone(&hits);
        thread::spawn(move || { hits.fetch_add(5, Ordering::SeqCst); })
    }).collect();
    for h in hs { h.join().unwrap(); }
    println!("{}", hits.load(Ordering::SeqCst));
}
// Output: 8000
// Output: v2
// Output: 20
```

### One-Time Setup: OnceLock and LazyLock
```rust
use std::sync::{LazyLock, OnceLock};

static TABLE: LazyLock<Vec<u32>> = LazyLock::new(|| (1..=5).map(|n| n * n).collect());
static NAME: OnceLock<String> = OnceLock::new();

fn main() {
    println!("{:?}", *TABLE);                      // built on first use, once
    NAME.set("app".to_string()).unwrap();          // set exactly once
    println!("{:?} {:?}", NAME.get(), NAME.set("other".to_string()).is_err());
}
// Output: [1, 4, 9, 16, 25]
// Output: Some("app") true
```

### async and await
`async fn` returns a future that does nothing until it is awaited on a runtime. The standard library has no runtime: most programs use **Tokio**.

```rust ignore
// Cargo.toml: tokio = { version = "1", features = ["full"] }
use std::time::Duration;

async fn fetch(id: u32) -> u32 {
    tokio::time::sleep(Duration::from_millis(100)).await;   // yields instead of blocking a thread
    id * 2
}

#[tokio::main]
async fn main() {
    let (a, b) = tokio::join!(fetch(1), fetch(2));          // run both at the same time
    println!("{a} {b}");

    let handle = tokio::spawn(async { fetch(3).await });    // a task, like a light thread
    println!("{}", handle.await.unwrap());
}
```

| Use | When |
|---|---|
| Threads (`std::thread`, `rayon`) | CPU-heavy work, a few long-running jobs |
| `async` (Tokio) | many tasks that mostly wait: network servers and clients |
| Channels | passing work or results between threads and tasks |
| `Arc<Mutex<T>>` | a few shared values that really must be shared |

## Macros

### Common Macros
| Macro | Does |
|---|---|
| `println!`, `eprintln!`, `format!`, `write!` | formatted output |
| `vec![1, 2, 3]` | build a `Vec` |
| `assert!`, `assert_eq!`, `assert_ne!`, `debug_assert!` | checks that panic when false |
| `panic!`, `todo!`, `unimplemented!`, `unreachable!` | stop on purpose |
| `matches!(x, pattern)` | is it this pattern? |
| `dbg!(expr)` | print the expression, its value and the line, to stderr, and return the value |
| `include_str!("file")` | the text of a file, at compile time |
| `env!("NAME")`, `option_env!` | an environment variable, at compile time |
| `cfg!(...)`, `#[cfg(...)]` | conditional compilation |
| `concat!`, `stringify!`, `line!`, `file!` | build text at compile time |

### Declarative Macros
`macro_rules!` matches patterns in the code you pass and writes new code from them.

```rust
macro_rules! square {
    ($x:expr) => { $x * $x };
}

macro_rules! hashmap {
    ( $( $k:expr => $v:expr ),* $(,)? ) => {{        // zero or more "key => value" pairs
        let mut m = std::collections::BTreeMap::new();
        $( m.insert($k, $v); )*
        m
    }};
}

macro_rules! maximum {
    ($x:expr) => { $x };
    ($x:expr, $($rest:expr),+) => {{ let a = $x; let b = maximum!($($rest),+); if a > b { a } else { b } }};
}

fn main() {
    println!("{}", square!(3 + 1));                   // (3 + 1) * (3 + 1): $x is an expression, not text
    let m = hashmap! { "a" => 1, "b" => 2, };
    println!("{:?}", m);
    println!("{}", maximum!(3, 9, 4));
}
// Output: 16
// Output: {"a": 1, "b": 2}
// Output: 9
```

Procedural macros (`#[derive(Serialize)]`, `#[tokio::main]`, `#[test]`) are Rust functions that transform code. They live in their own crate, so you mostly **use** them rather than write them.

## Testing

### Unit Tests
Unit tests live next to the code in a `#[cfg(test)]` module, which is only compiled by `cargo test`.

```rust
pub fn add(a: i32, b: i32) -> i32 { a + b }

pub fn divide(a: i32, b: i32) -> Result<i32, String> {
    if b == 0 { Err("divide by zero".to_string()) } else { Ok(a / b) }
}

#[cfg(test)]
mod tests {
    use super::*;                                  // bring the parent's items in

    #[test]
    fn adds() {
        assert_eq!(add(2, 3), 5);
        assert_ne!(add(2, 3), 6);
        assert!(add(1, 1) > 1, "sum was {}", add(1, 1));   // an optional message
    }

    #[test]
    fn division_by_zero_is_an_error() {
        assert_eq!(divide(1, 0), Err("divide by zero".to_string()));
    }

    #[test]
    #[should_panic(expected = "index out of bounds")]
    fn panics_on_purpose() {
        let v = vec![1];
        let _ = v[5];
    }

    #[test]
    fn can_return_a_result() -> Result<(), String> {   // `?` works inside
        let n = divide(10, 2)?;
        assert_eq!(n, 5);
        Ok(())
    }

    #[test]
    #[ignore = "slow"]                             // run with: cargo test -- --ignored
    fn slow_one() {}
}
```

```bash
cargo test                       # everything
cargo test divide                # tests with "divide" in their name
cargo test -- --nocapture        # show println! output
cargo test -- --test-threads=1   # one at a time
cargo test --lib                 # only unit tests
cargo test --doc                 # only the examples in doc comments
```

### Integration Tests and Doc Tests
```text
myapp/
├── src/lib.rs
└── tests/
    └── api.rs        each file here is its own crate, and uses only your public API:
                      use myapp::add;   #[test] fn works() { assert_eq!(add(1, 2), 3); }
```

An example in a doc comment is compiled and run by `cargo test`, so the documentation cannot go out of date:

```rust
/// Adds two numbers.
///
/// ```
/// assert_eq!(myapp::add(2, 3), 5);
/// ```
pub fn add(a: i32, b: i32) -> i32 { a + b }
```

## Unsafe Rust

`unsafe` marks code where **you**, not the compiler, promise the rules are kept. It unlocks five things: dereferencing raw pointers, calling `unsafe` functions, accessing `static mut`, implementing `unsafe` traits, and accessing union fields. It does not turn the borrow checker off.

```rust
unsafe extern "C" {                               // call a C function (here from the C library)
    fn abs(x: i32) -> i32;
}

unsafe fn read_twice(p: *const i32) -> i32 {      // the caller must make sure p is valid
    unsafe { *p + *p }
}

fn main() {
    let mut n = 5;
    let p = &mut n as *mut i32;                   // making a raw pointer is safe
    unsafe {
        *p += 1;                                  // using it is not
        println!("{}", *p);
        println!("{}", read_twice(p));
        println!("{}", abs(-3));
    }
}
// Output: 6
// Output: 12
// Output: 3
```

Keep `unsafe` blocks small, wrap them in a safe function that checks the conditions, and write a `// SAFETY:` comment saying why the promise holds.

## Standard Library

### Files, Input and Output
```rust no_run
use std::fs::{self, File, OpenOptions};
use std::io::{self, BufRead, BufReader, Read, Write};

fn main() -> io::Result<()> {
    let text = fs::read_to_string("notes.txt")?;            // the whole file
    fs::write("out.txt", "hello\n")?;                       // create or replace
    let bytes = fs::read("image.png")?;

    let mut log = OpenOptions::new().append(true).create(true).open("log.txt")?;
    writeln!(log, "line {}", 1)?;

    let file = File::open("notes.txt")?;
    for line in BufReader::new(file).lines() {              // one line at a time
        println!("{}", line?);
    }

    let mut input = String::new();
    io::stdin().read_line(&mut input)?;                     // from the keyboard
    println!("{} {}", text.len() + bytes.len(), input.trim());

    fs::create_dir_all("a/b")?;
    fs::remove_file("out.txt")?;
    Ok(())
}
```

### Paths, Environment, Time and Processes
```rust
use std::path::{Path, PathBuf};
use std::time::{Duration, Instant};

fn main() {
    let p = Path::new("/tmp/data/report.txt");
    println!("{:?} {:?} {:?}", p.file_name().unwrap(), p.extension().unwrap(), p.parent().unwrap());
    let q: PathBuf = ["/tmp", "data", "x.csv"].iter().collect();
    println!("{}", q.display());
    println!("{}", q.with_extension("json").display());
    println!("{}", Path::new("a").join("b").display());

    let d = Duration::from_millis(1500);
    println!("{} {} {:?}", d.as_secs(), d.as_secs_f64(), Duration::from_secs(90));

    let start = Instant::now();
    let elapsed = start.elapsed();                          // a monotonic clock for measuring
    println!("{}", elapsed < Duration::from_secs(5));

    let args: Vec<String> = std::env::args().collect();     // args[0] is the program
    println!("{}", args.len() >= 1);
    println!("{:?}", std::env::var("DEFINITELY_NOT_SET_12345").is_err());
}
// Output: "report.txt" "txt" "/tmp/data"
// Output: /tmp/data/x.csv
// Output: /tmp/data/x.json
// Output: a/b
// Output: 1 1.5 90s
// Output: true
// Output: true
// Output: true
```

```rust no_run
use std::process::{self, Command};

fn main() {
    let out = Command::new("echo").arg("hi").output().expect("could not run echo");
    println!("{}", String::from_utf8_lossy(&out.stdout));
    if !out.status.success() {
        eprintln!("failed");
        process::exit(1);                                   // exit with a code
    }
}
```

### Common Crates
These are not in the standard library, but nearly every project uses some of them. Add one with `cargo add name`.

| Crate | For |
|---|---|
| `serde`, `serde_json` | converting data to and from JSON and other formats |
| `tokio` | the async runtime |
| `clap` | command-line arguments |
| `anyhow`, `thiserror` | error handling |
| `rand` | random numbers |
| `regex` | regular expressions |
| `reqwest` | an HTTP client |
| `axum`, `actix-web` | web servers |
| `tracing` | logging and diagnostics |
| `rayon` | parallel iterators |
| `itertools` | more iterator methods |
| `chrono`, `time` | dates and times |
| `sqlx`, `diesel` | databases |

## Best Practices

### Code Organization
- Run `cargo fmt` and `cargo clippy` on every change; make `cargo clippy -- -D warnings` part of CI.
- Take the most general input type: `&str` rather than `&String`, `&[T]` rather than `&Vec<T>`, `impl AsRef<Path>` for paths.
- Use **enums** to make impossible states impossible, instead of several booleans.
- Use a **newtype** (`struct UserId(u64);`) so a user id and an order id cannot be mixed up.
- Derive `Debug` on every type, and `Clone`, `PartialEq`, `Default` where they make sense.
- Keep public APIs small: start everything private and add `pub` as needed.
- Write doc comments (`///`) with examples on public items.

### Ownership and Error Habits
- Borrow by default; take ownership only when the function needs to keep or consume the value.
- Avoid `.clone()` as a way to silence the borrow checker: ask which value should own the data.
- Return `Result` for failures that can happen; keep `unwrap` and `expect` for tests and real bugs.
- Use `?` to pass errors up and add context where they are handled.
- Prefer iterators to index loops: no off-by-one errors, no bounds checks, and the same speed.
- Avoid `unsafe`. If you need it, keep it tiny and explain it.

### Performance Tips
- **Measure in release mode** (`cargo build --release`). Debug builds can be 10 to 100 times slower.
- Preallocate with `Vec::with_capacity` and `String::with_capacity` when you know the size.
- Pass `&str` and slices; allocate a `String` only when you must own the text.
- Prefer `Vec` and arrays to linked lists: contiguous memory is fast.
- Chains of iterator adapters compile to a single loop: no need to hand-write loops for speed.
- Avoid locking in hot paths; try message passing, atomics, or per-thread data.
- Profile before optimising (`perf`, `cargo flamegraph`, `criterion` for benchmarks).
- In `Cargo.toml` `[profile.release]`: `lto = true`, `codegen-units = 1` give smaller, faster binaries at the cost of build time.

## Common Patterns

### Builder
```rust
#[derive(Debug)]
struct Request { url: String, retries: u32, verbose: bool }

struct RequestBuilder { url: String, retries: u32, verbose: bool }

impl RequestBuilder {
    fn new(url: &str) -> Self { Self { url: url.into(), retries: 3, verbose: false } }
    fn retries(mut self, n: u32) -> Self { self.retries = n; self }      // takes self, returns self: chains
    fn verbose(mut self, v: bool) -> Self { self.verbose = v; self }
    fn build(self) -> Request { Request { url: self.url, retries: self.retries, verbose: self.verbose } }
}

fn main() {
    let r = RequestBuilder::new("example.org").retries(5).verbose(true).build();
    println!("{:?}", r);
}
// Output: Request { url: "example.org", retries: 5, verbose: true }
```

### Newtype and TryFrom
```rust
use std::convert::TryFrom;

#[derive(Debug, PartialEq)]
struct Even(u32);                                   // a value that can only be even

impl TryFrom<u32> for Even {
    type Error = String;
    fn try_from(n: u32) -> Result<Self, Self::Error> {
        if n % 2 == 0 { Ok(Even(n)) } else { Err(format!("{n} is odd")) }
    }
}

fn main() {
    println!("{:?}", Even::try_from(4));
    println!("{:?}", Even::try_from(5));
    let e: Result<Even, _> = 8u32.try_into();
    println!("{:?}", e);
}
// Output: Ok(Even(4))
// Output: Err("5 is odd")
// Output: Ok(Even(8))
```

### State Machine with an Enum
```rust
#[derive(Debug, Clone, Copy, PartialEq)]
enum Light { Red, Green, Yellow }

impl Light {
    fn next(self) -> Light {
        match self {
            Light::Red => Light::Green,
            Light::Green => Light::Yellow,
            Light::Yellow => Light::Red,
        }                                          // add a variant and the compiler lists every match to update
    }
}

fn main() {
    let mut l = Light::Red;
    for _ in 0..4 {
        print!("{:?} ", l);
        l = l.next();
    }
    println!();
}
// Output: Red Green Yellow Red 
```

### RAII Guard
Tie cleanup to the end of a scope with `Drop`: the lock, file or connection is released even on an early return or a panic.

```rust
struct Timer(&'static str);

impl Drop for Timer {
    fn drop(&mut self) {
        println!("{} finished", self.0);
    }
}

fn work() -> Result<(), String> {
    let _t = Timer("work");
    Err("failed early".into())                      // _t is still dropped
}

fn main() {
    println!("{:?}", work());
}
// Output: work finished
// Output: Err("failed early")
```

## Build and Deployment

### Release Builds and Targets
```bash
cargo build --release                       # target/release/myapp

# A static Linux binary that runs on any distribution
rustup target add x86_64-unknown-linux-musl
cargo build --release --target x86_64-unknown-linux-musl

# See the installed and available targets
rustup target list
rustc --print target-list | head

# Smaller binaries: in Cargo.toml [profile.release] set
#   opt-level = "z"   lto = true   codegen-units = 1   panic = "abort"   strip = true

cargo install --path .                      # install your tool into ~/.cargo/bin
cargo install ripgrep                       # install a published tool from crates.io
```

Cross-compiling to another operating system also needs that system's linker; tools like `cross` and `cargo-zigbuild` set that up for you.

### Conditional Compilation
```rust
#[cfg(target_os = "linux")]
fn platform() -> &'static str { "linux" }

#[cfg(target_os = "macos")]
fn platform() -> &'static str { "macos" }

#[cfg(not(any(target_os = "linux", target_os = "macos")))]
fn platform() -> &'static str { "other" }

fn main() {
    println!("{}", platform().len() > 0);
    if cfg!(debug_assertions) {
        println!("this is a debug build");
    }
}
```

### Docker
```dockerfile
FROM rust:1 AS build
WORKDIR /app
COPY . .
RUN cargo build --release

FROM debian:stable-slim
COPY --from=build /app/target/release/myapp /usr/local/bin/myapp
CMD ["myapp"]
```

### Publishing a Crate
```bash
cargo login                  # once, with a token from crates.io
cargo package --list         # what would be uploaded
cargo publish --dry-run
cargo publish
cargo yank --version 0.1.0   # stop new projects choosing a bad version
```

## Quick Reference

These are reminders for looking things up, not complete programs: each idea is a full, checked example earlier on this page.

### Syntax
```rust
let x = 5;                       // immutable
let mut y = 5;                   // mutable
const N: usize = 10;             // constant
fn f(a: i32, b: &str) -> bool { true }
struct S { a: i32 }              // fields
enum E { A, B(i32), C { x: i32 } }
impl S { fn m(&self) {} }        // methods
trait T { fn t(&self); }
impl T for S { fn t(&self) {} }
mod m { pub fn g() {} }
use std::collections::HashMap;
```

### Control Flow
```rust ignore
if c { } else { }
match v { 0 => {}, 1..=5 => {}, _ => {} }
if let Some(x) = opt { }
let Some(x) = opt else { return };
while c { }  loop { break; }
for i in 0..10 { }  for x in &v { }  for (i, x) in v.iter().enumerate() { }
```

### Ownership
```rust ignore
let b = a;               // move (or copy for Copy types)
let b = a.clone();       // explicit copy
let r = &a;              // shared borrow
let m = &mut a;          // mutable borrow: only one at a time
fn f<'a>(x: &'a str) -> &'a str { x }
```

### Common Types
```rust ignore
Option<T>      Some(x) | None
Result<T, E>   Ok(x) | Err(e)
Vec<T>  String  &str  &[T]  [T; N]  (A, B)
Box<T>  Rc<T>  Arc<T>  RefCell<T>  Mutex<T>
HashMap<K, V>  HashSet<T>  BTreeMap<K, V>  VecDeque<T>
```

### Error Handling
```rust ignore
let n: i32 = s.parse()?;         // return the error early
opt.ok_or("missing")?;           // Option to Result
r.map_err(|e| MyErr::from(e))?;  // change the error type
r.unwrap_or(0);  r.unwrap_or_default();  r.expect("why");
fn main() -> Result<(), Box<dyn std::error::Error>> { Ok(()) }
```

### Commands
```bash
cargo new app && cargo run         # make and run
cargo check                        # fast type check
cargo test                         # test
cargo fmt && cargo clippy          # format and lint
cargo build --release              # optimised build
cargo add crate_name               # add a dependency
cargo doc --open                   # documentation
rustup update                      # update Rust
```

## See Also

- [The Rust Programming Language](https://doc.rust-lang.org/book/) - The official book: the best place to start
- [Rust by Example](https://doc.rust-lang.org/rust-by-example/) - Learn from short runnable examples
- [Rust Language Cheat Sheet](https://cheats.rs/) - A compact cheat sheet of the whole language, a good companion to this page
- [Standard Library Documentation](https://doc.rust-lang.org/std/) - Every type and method in `std`
- [The Cargo Book](https://doc.rust-lang.org/cargo/) - Cargo in full
- [The Rust Reference](https://doc.rust-lang.org/reference/) - The language, precisely
- [The Edition Guide](https://doc.rust-lang.org/edition-guide/) - What each edition changed and how to move to it
- [The Rustonomicon](https://doc.rust-lang.org/nomicon/) - Unsafe Rust
- [Release notes](https://doc.rust-lang.org/releases.html) - What each new version adds
- [Rustlings](https://github.com/rust-lang/rustlings) - Small exercises that teach by fixing errors
- [crates.io](https://crates.io/) and [docs.rs](https://docs.rs/) - Find crates and read their documentation
- [Rust API Guidelines](https://rust-lang.github.io/api-guidelines/) - How to design a library
- [Clippy lints](https://clippy.rust-lang.org/master/) - What `cargo clippy` checks
- `rustc --explain E0382` - Explains any compiler error code
