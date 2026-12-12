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

## Drip Irrigation Calculator

**Use it online: [yousafsz.github.io/my-tools/drip.html](https://yousafsz.github.io/my-tools/drip.html)** (by [TopGadgets.pk](https://topgadgets.pk))

Plan a 16 mm LDPE drip line, in feet or metres.

- **One row of plants** – number of plants, distance between plants, distance from the tap or timer to the first plant.
- **Large area** – rows and columns, distance between rows, and a layout choice: a main line with one 16 mm line per row, or one long line that turns at each row.
- **Emitters** – a dripper pushed straight into the 16 mm pipe, or a bubbler with a small connector in the 16 mm pipe and 6 mm small pipe to the plant. Plus emitters per plant, small pipe for each bubbler, and spare pipe.
- **Results** – 16 mm pipe, 6 mm small pipe, drippers or bubblers, small connectors, end plugs, tees, elbows, quick connector, pipe holders, water flow, water per watering, and 400 m pipe rolls.

The maths lives in `drip-calc.js`. Results are estimates for planning. Lay the pipe out and measure again before you cut.
