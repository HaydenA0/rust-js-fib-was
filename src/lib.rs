pub fn fibannoci(n: u32) -> u64 {
    if n <= 1 {
        u64::from(n)
    } else {
        fibannoci(n - 1) + fibannoci(n - 2)
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn fibannoci_wasm(n: u32) -> u64 {
    fibannoci(n)
}
