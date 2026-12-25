# G03 · Altimeter

Steam gauges · X4 upper · Hybrid / Steam

**Interface**  Driver + barometric encoder

**Fit check**  Allow finger clearance for the setting knob. Check units, scale wraparound and the barometric setting display.

[Review in browser](https://robgrady.github.io/snappanel/front/altimeter/) · [Propose a reference](https://github.com/robgrady/snappanel/issues/new?title=G03+%C2%B7+Altimeter+%E2%80%94+hardware+reference&body=https%3A%2F%2Frobgrady.github.io%2Fsnappanel%2Ffront%2Faltimeter%2F%0A%0AMaker%2C+model+and+revision%0A%0AOriginal+link+and+reuse+license%0A%0AIntended+side%2C+bay+and+carrier%0A%0AMeasured+dimensions%2C+hole+pattern%2C+mass+and+cable+exit%0A%0APower%2C+data+and+simulator%0A%0AAdapter+revision%2C+checks+and+evidence%0A)

## References

The dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) is working toward fully functional F-4 Phantom simulator cockpits for home builders. Thanks to Biggus for the pilot panels and Des for the gauge models. [Contributions and sources](../../RWR/CREDITS.md)

[PH-X2B · Des’s OpenPhantom gauges in 3D](https://robgrady.github.io/snappanel/front/gauges/) · SnapPanel · fit study

Review the raised pair, check each side section and pull the replacement carrier forward. Trial parts are for unpowered checks.

[OpenPhantom · Altitude Indicator](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Shared/Altitude%20Indicator) · OpenPhantom contributor · Des (Des-mundo)

The body crosses the beam at the original PH-X2 location. In PH-X2B the raised case clears it by 11.7 mm. Check the flange on a printed coupon.

[OpenPhantom · X27 stepper board](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Shared/PCB%20Gerbers/Microcontroller-agnostic/X27%20stepper%20board) · OpenPhantom contributor · Biggus (Biggus22)

Optional gauge driver reference. Check motor, driver, power and firmware separately before any electrical trial.

[SIMKITS · TRC Basic Six](https://www.simkits.com/product/trc-basic-six-starter-pack/) · Commercial hardware

Physical instrument reference. Measure each case and shaft separately and check the controller and simulator version.

## Adapter evidence

op-alt / PH-X2B / OpenPhantom 1e88154 / modeled / 11.7 mm nominal case gap to the intact beam. Printed fit, clamp loads and powered operation remain open.

Edit [module.json](module.json) for this function. Reuse the [reference library](../../references.json) and record each tested combination in the [adapter log](../../adapters.json).
