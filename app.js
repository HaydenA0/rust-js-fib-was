const statusEl = document.querySelector("#status");
const formEl = document.querySelector("#benchmark-form");
const fibInputEl = document.querySelector("#fib-input");
const iterationsInputEl = document.querySelector("#iterations-input");

const jsResultEl = document.querySelector("#js-result");
const jsTotalEl = document.querySelector("#js-total");
const jsAverageEl = document.querySelector("#js-average");
const wasmResultEl = document.querySelector("#wasm-result");
const wasmTotalEl = document.querySelector("#wasm-total");
const wasmAverageEl = document.querySelector("#wasm-average");
const winnerEl = document.querySelector("#winner");
const ratioEl = document.querySelector("#ratio");
const matchEl = document.querySelector("#match");

function fibannociJs(input) {
  if (input <= 1) {
    return BigInt(input);
  }

  return fibannociJs(input - 1) + fibannociJs(input - 2);
}

function benchmark(label, iterations, fn) {
  fn();

  const startedAt = performance.now();
  let result;

  for (let i = 0; i < iterations; i += 1) {
    result = fn();
  }

  const totalMs = performance.now() - startedAt;
  return {
    label,
    result,
    totalMs,
    averageMs: totalMs / iterations,
  };
}

function formatMs(value) {
  return `${value.toFixed(3)} ms`;
}

function renderBenchmark(jsRun, wasmRun) {
  jsResultEl.textContent = jsRun.result.toString();
  jsTotalEl.textContent = formatMs(jsRun.totalMs);
  jsAverageEl.textContent = formatMs(jsRun.averageMs);

  wasmResultEl.textContent = wasmRun.result.toString();
  wasmTotalEl.textContent = formatMs(wasmRun.totalMs);
  wasmAverageEl.textContent = formatMs(wasmRun.averageMs);

  const outputsMatch = jsRun.result === wasmRun.result;
  matchEl.textContent = outputsMatch ? "Matched" : "Mismatch";

  const winner = jsRun.averageMs <= wasmRun.averageMs ? jsRun : wasmRun;
  const slower = winner === jsRun ? wasmRun : jsRun;
  winnerEl.textContent = winner.label;
  ratioEl.textContent =
    slower.averageMs === 0
      ? "n/a"
      : `${(slower.averageMs / winner.averageMs).toFixed(2)}x`;
}

async function loadWasm() {
  const response = await fetch("./target/wasm32-unknown-unknown/release/fibannoci_was.wasm");
  if (!response.ok) {
    throw new Error("Compiled wasm file was not found. Build the wasm target first.");
  }

  let instance;

  try {
    ({ instance } = await WebAssembly.instantiateStreaming(response, {}));
  } catch {
    const bytes = await response.arrayBuffer();
    ({ instance } = await WebAssembly.instantiate(bytes, {}));
  }

  const exported = instance.exports.fibannoci_wasm;

  if (typeof exported !== "function") {
    throw new Error("The wasm export `fibannoci_wasm` is missing.");
  }

  return exported;
}

let fibannociWasm;

try {
  fibannociWasm = await loadWasm();
  statusEl.textContent = "WebAssembly module loaded. Ready to benchmark.";
} catch (error) {
  statusEl.textContent = error.message;
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!fibannociWasm) {
    statusEl.textContent = "WebAssembly is not ready yet.";
    return;
  }

  const input = Number(fibInputEl.value);
  const iterations = Number(iterationsInputEl.value);

  if (!Number.isInteger(input) || input < 0 || input > 45) {
    statusEl.textContent = "Use an integer from 0 to 45 so the recursive benchmark stays responsive.";
    return;
  }

  if (!Number.isInteger(iterations) || iterations < 1) {
    statusEl.textContent = "Iterations must be a positive integer.";
    return;
  }

  const jsRun = benchmark("JavaScript", iterations, () => fibannociJs(input));
  const wasmRun = benchmark("Rust WebAssembly", iterations, () => fibannociWasm(input));

  renderBenchmark(jsRun, wasmRun);
  statusEl.textContent = `Completed ${iterations} iterations for fibannoci(${input}).`;
});
