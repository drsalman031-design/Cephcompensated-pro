# CephCompensatePro

A chairside cephalometric screen for skeletal class, dental compensation, and Steiner’s planned incisor position.

Open the app: https://drsalman031-design.github.io/Cephcompensated-pro/

## Run it locally

```bash
npm install --legacy-peer-deps
npm run dev
```

The dev server listens on port 43123.

## Entering values

Paste a tracing into **Paste from the ceph printout**, then choose **Fill the form**. Decimals are kept (for example `4.5`).

Steiner lines carry two numbers for each front tooth. Both are read:

```
U1-NA 6.5 mm / 28°
L1-NB 5/30
U1-NA (mm) 4.5
U1-NA (deg) 22
Pog-NB 2.5
```

You can also type `4.5/22` in either box of a front-tooth row. The left box is millimetres (how far forward). The right box is degrees (tilt).

The Steiner stick table keeps those two numbers on separate rows so a decimal is never mixed up with the tilt.
