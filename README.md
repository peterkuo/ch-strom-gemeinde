# Stromtarif & Solar CH (`ch-strom-gemeinde`)

Switzerland **2026 ElCom Municipal Electricity Tariff & Rooftop Solar Feed-In Simulator** (`v001 · Beta`, 100% offline PWA — calculation inputs and results stay 100% in your browser).

## Highlights
- **ElCom 2026 4-Component Tariff + Unbundled Metering**: Editable municipal Energy (`12.11 Rp./kWh`), Grid Usage / Netznutzung (`10.75 Rp./kWh`, already including `0.41 Rp./kWh` Swissgrid Stromreserve, SDL, and `0.05 Rp./kWh` solidarisierte Kosten), Municipal Levies (`1.00 Rp./kWh`), and 2026 separate Metering Fee (`CHF 74.40/yr`), plus nationwide 2026 Federal **Netzzuschlag (`2.30 Rp./kWh`, Art. 35 EnG)** and **8.1% Swiss VAT (MwSt)**.
- **New 2026 Solar Feed-In Minimum Guarantee (`EnG Art. 15 Abs. 1bis / EnV Art. 12 Abs. 1bis`)**: Editable 3-decimal BFE quarterly reference market price (`Referenz-Marktpreis`, e.g., Q1 2026 `10.266 Rp./kWh`, Q2 2026 `3.896 Rp./kWh`) with automatic statutory floor (`6.00 Rp./kWh` for `< 30 kW`, `6.20 Rp./kWh` for `30–<150 kW` full feed-in, market price for `≥ 150 kW`; with explicit disclosure of `180 ÷ P Rp./kWh` for `30–<150 kW` systems with self-consumption and quarterly floor settlement).
- **Official ElCom Profiles**: `H2` (`2,500 kWh`), `H4` (`4,500 kWh`, default = `CHF 1,352.98/yr`), `H8` (`7,500 kWh` + illustrative PV), `H7` (`13,000 kWh` + illustrative PV).
- **Exact BigInt Arithmetic**: Zero floating-point math, exact Swiss Rappen (`CHF 0.01`, `HALF_UP`), 16 independent hand-calculation oracles, and 8 R230 probes.
