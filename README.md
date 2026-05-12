# fibannoci-was

Simple benchmark app that compares the same recursive Fibonacci implementation in plain JavaScript and Rust compiled to WebAssembly.

## Showcase

![Benchmark UI](./showcase.png)

## What it does

- Runs Fibonacci in JavaScript
- Runs Fibonacci in Rust WebAssembly
- Measures total and average execution time
- Confirms both implementations return the same result

## Requirements

- Rust
- `wasm32-unknown-unknown` target
- A local static file server

Install the wasm target if needed:

```bash
rustup target add wasm32-unknown-unknown
```

## Run it

Build the WebAssembly binary:

```bash
./build-wasm.sh
```

Serve the project directory:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

## Project files

- `index.html` renders the interface
- `styles.css` styles the page
- `app.js` runs both benchmarks in the browser
- `src/lib.rs` contains the Rust Fibonacci implementation exported to wasm
- `build-wasm.sh` builds `target/wasm32-unknown-unknown/release/fibannoci_was.wasm`
