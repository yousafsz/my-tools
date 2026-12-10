# My Tools

Small free tools, built by [TopGadgets.pk](https://topgadgets.pk).

No install, no internet needed after the page loads. You can also open `index.html` from this repo in any browser.

## Spray Nozzle Flow Rate Calculator

**Use it online: [yousafsz.github.io/my-tools](https://yousafsz.github.io/my-tools/)** (by [TopGadgets.pk](https://topgadgets.pk))

- **Nozzle type** – pick from 13 types (mist, fog, full cone, flat jet, flood jet, spiral, cleaning, multi jet, oil burner, fine atomizing, two fluid, dry fog, wind jet). It sets the pressure rule and warns if your pressure is unusual for that type. Two fluid, dry fog and wind jet nozzles use air, so the liquid rule is not applied to them. For full cone nozzles you can also pick the thread and orifice size, and the tool loads the flow from the TopGadgets.pk full cone data sheet. Other types have no per-orifice flow data yet, so you enter the flow from your nozzle's chart.
- **Flow at a different pressure** – flow changes with the square root of pressure.
- **Pressure for a target flow** – the same rule turned around.
- **Litres per acre / hectare** – from nozzle flow, speed and nozzle spacing, and backwards.
- **Tank run time** – how long a tank lasts and how much land it covers.

The maths lives in `calc.js`. Results are for planning. Check the nozzle maker's chart, test with a bucket and timer, and follow the chemical label.
