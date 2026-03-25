# ocpi-gen

> **A zero-dependency TypeScript type generator for the [OCPI 2.2.1](https://github.com/ocpi/ocpi) protocol.**

Reads the official OCPI AsciiDoc spec files and emits a fully typed library — annotated with JSDoc, cardinality, and type constraints.

---

## 🚀 Features

- ✅ **88 types** generated (59 interfaces + 29 enums)
- ✅ Fully JSDoc-annotated (sourced directly from spec)
- ✅ `@maxLength` and `@remarks` support
- ✅ Modular output with barrel exports
- ✅ Smart cross-module import resolution
- ✅ **Pre-generated output included** (see `output/ocpi-2.2.1`)

---

## 📂 Output Structure

```text
output/ocpi-2.2.1/
├── index.ts           (Root barrel)
├── enums/             (30 Enums: Status, ConnectorType, etc.)
└── types/             (58 Interfaces: Location, EVSE, CDR, etc.)
```

---

## 🛠️ Usage Example

```ts
import { Location, Status, ConnectorType } from './output/ocpi-2.2.1';

const myLocation: Location = {
  id: 'LOC-1',
  status: Status.AVAILABLE,
  address: '350 5th Ave, New York, NY 10118',
  // and 50+ other properties typed correctly...
};
```

---

## 💻 Generator Usage (CLI)

### Install

```bash
git clone https://github.com/emintokluu/ocpi-gen.git
cd ocpi-gen
npm install
```

### Run Generator

```bash
# Outputs to ./output/ocpi-2.2.1
npm run generate
```

---

## 📜 License

[MIT](LICENSE) © ocpi-gen contributors
