# N05 · Autopilot / flight director mode panel

Navigation and radios · Lower pair · Candidate

**Interface**  Readouts + encoders + mode keys

**Fit check**  Mark the width across the lower bays. Verify each mode light follows simulator state after commands from another device.

[Review in browser](https://robgrady.github.io/snappanel/front/autopilot/) · [Propose a reference](https://github.com/robgrady/snappanel/issues/new?title=N05+%C2%B7+Autopilot+%2F+flight+director+mode+panel+%E2%80%94+hardware+reference&body=https%3A%2F%2Frobgrady.github.io%2Fsnappanel%2Ffront%2Fautopilot%2F%0A%0AMaker%2C+model+and+revision%0A%0AOriginal+link+and+reuse+license%0A%0AIntended+side%2C+bay+and+carrier%0A%0AMeasured+dimensions%2C+hole+pattern%2C+mass+and+cable+exit%0A%0APower%2C+data+and+simulator%0A%0AAdapter+revision%2C+checks+and+evidence%0A)

## References

The dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) is working toward fully functional F-4 Phantom simulator cockpits for home builders. Thanks to Biggus for the pilot panels and Des for the gauge models. [Contributions and sources](../../RWR/CREDITS.md)

[OpenPhantom · pilot AFCS](https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b/Pilot/AFCS) · OpenPhantom contributor · Biggus (Biggus22)

Compare this work in progress with PH-04. Check the switch bodies and fastener pattern separately.

[RealSimGear · GFC500](https://realsimgear.com/products/realsimgear-gfc500-autopilot-for-x-plane-p3d-fsx) · Commercial hardware

Compare control width, mode indications and aircraft support.

[Logitech G · Flight Multi Panel](https://www.logitechg.com/en-us/shop/p/flight-simulator-autopilot-multipanel) · Commercial hardware

Multi-function module. Check support for each control and account for the shared panel width.

## Adapter evidence

No adapter has verified fit. A product listing or a community build alone cannot establish compatibility.

Edit [module.json](module.json) for this function. Reuse the [reference library](../../references.json) and record each tested combination in the [adapter log](../../adapters.json).
