# Cebu Transportation Intelligence

SulitSpot PH classifies every Cebu city and municipality into its real-world regional transport corridor (`resolveCebuCorridor()` in `lib/transportation.ts`) instead of reusing generic templates:
- **Metro Cebu Core** (`cebu-city`, `mandaue-city`, `talisay-city`, `consolacion`, `liloan`, `minglanilla`): Modern/Traditional Jeepney, Taxi/Grab, Private Car.
- **Mactan Island** (`lapu-lapu-city`, `cordova`): Mactan-bound Bus / Modern Jeepney, MCIA Airport Taxi/Grab, Bridge/CCLEX Private Car.
- **South Cebu** (`moalboal`, `oslob`, `carcar-city`, `badian`, etc.): Cebu South Bus Terminal (Ceres Bus / V-Hire) + Private Car.
- **North Cebu** (`danao-city`, `bogo-city`, `daanbantayan`, `toledo-city`, etc.): Cebu North Bus Terminal (Ceres Bus / V-Hire) + Private Car.
- **Cebu Island Municipalities** (`bantayan`, `santa-fe`, `madridejos`, Camotes): North Bus Terminal + Passenger/RORO Ferry.
