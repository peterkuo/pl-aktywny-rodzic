'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "pl-aktywny-rodzic",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "PL",
    "jurisdiction": "PL-National",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Ustawa z dnia 15 maja 2024 r. o wspieraniu rodziców w aktywności zawodowej oraz w wychowaniu dziecka – „Aktywny rodzic” (t.j. Dz.U. 2026 poz. 532), Rozporządzenie RM z 11.09.2025 (Dz.U. 2025 poz. 1242), Obwieszczenia MRPiPS (M.P. 2025 poz. 283 i M.P. 2026 poz. 318), Ustawa o pomocy państwa w wychowywaniu dzieci (800+)",
    "officialUrl": "https://www.gov.pl/web/rodzina/aktywny-rodzic",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Warsaw",
    "sources": [
      "Sejm RP ISAP (https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20260000532): Ustawa z dnia 15 maja 2024 r. – „Aktywny rodzic” (t.j. Dz.U. 2026 poz. 532; Art. 9–13 Aktywni rodzice w pracy 1,500/1,900 PLN, Art. 14–16 Aktywnie w żłobku do 1,500/1,900 PLN, Art. 17–21 Aktywnie w domu 500 PLN, Art. 75 ust. 10–11 limit 12,000 PLN pomniejszany o RKO).",
      "Rada Ministrów ISAP (https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20250001242): Minimalne wynagrodzenie za pracę w 2026 r. = 4,806.00 PLN brutto/mies. (100% = 4,806.00 PLN, 50% = 2,403.00 PLN, 30% preferencyjny ZUS / ulga na start = 1,441.80 PLN).",
      "MRPiPS ISAP (https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WMP20250000283 & https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WMP20260000318): Maksymalny koszt pobytu w żłobku (bez wyżywienia) uprawniający do „Aktywnie w żłobku” = 2,200.00 PLN/mies. w całym 2026 r. (1.04.2025–31.03.2026 oraz 1.04.2026–31.03.2027).",
      "Sejm RP ISAP (https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20160000195) & ZUS (https://www.zus.pl/aktywnyrodzic): Świadczenie wychowawcze Rodzina 800+ (800.00 PLN/mies.) łączy się ze wszystkimi trzema ścieżkami programu Aktywny Rodzic."
    ],
    "exclusions": [
      "Kalkulator obejmuje wyłącznie parametry ustawowe obowiązujące w 2026 r. (2026-01-01 – 2026-12-31). Zapowiedziana płaca minimalna 2027 (4,950 PLN) oraz kolejne obwieszczenie limitu żłobkowego (od 1.04.2027) nie są stosowane.",
      "Model v1 dotyczy standardowej miesięcznej kwalifikacji (bez 1-miesięcznego okresu ochronnego po utracie pracy z art. 11 ust. 4, bez dziennego proporcjonowania 800+ w miesiącu urodzenia/18. urodzin z art. 5 ust. 2 ustawy o 800+, bez koordynacji UE, pieczy zastępczej i dopłat gminnych)."
    ],
    "assumptions": [
      "Wszystkie kwoty są liczone w dokładnych groszach (1 PLN = 100 groszy, BigInt) bez błędów zmiennoprzecinkowych.",
      "Przy opiece naprzemiennej (art. 15 ust. 8) rodzic podaje wlasny udzial w oplacie za pobyt (parentStayFeeSharePln); doplata Aktywnie w zlobku jest ograniczona do min(udzial rodzica, polowa limitu 750/950 PLN).",
      "Kwota wcześniejszego RKO (art. 75 ust. 10–11) domyślnie wynosi 0,00 PLN, chyba że użytkownik wprowadzi pobraną wcześniej kwotę.",
      "Prognoza do końca okna 12–35 m-cy zakłada niezmieniony status zawodowy, opłatę żłobkową i stawki ustawowe z 2026 r."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "pl-aktywny-rodzic-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "pl2026"
    }
  ],
  "format": {
    "currency": "PLN",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "householdType",
      "type": "enum",
      "options": [
        "couple",
        "single"
      ],
      "default": "couple",
      "privacy": "private",
      "required": true
    },
    {
      "id": "childAgeMonths",
      "type": "integer",
      "min": "0",
      "max": "59",
      "default": "18",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "attendsNursery",
      "type": "boolean",
      "default": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "nurseryStayFeePln",
      "type": "money",
      "min": "0",
      "max": "2000000",
      "default": "1150.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "nurseryMealFeePln",
      "type": "money",
      "min": "0",
      "max": "500000",
      "default": "350.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parentAZusBasePln",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "6000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parentAStatus",
      "type": "enum",
      "options": [
        "standard",
        "preferential",
        "ulga_na_start",
        "krus_uniformed"
      ],
      "default": "standard",
      "privacy": "private",
      "required": true
    },
    {
      "id": "parentBZusBasePln",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "4806.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parentBStatus",
      "type": "enum",
      "options": [
        "standard",
        "preferential",
        "ulga_na_start",
        "krus_uniformed"
      ],
      "default": "standard",
      "privacy": "private",
      "required": true
    },
    {
      "id": "disabilityPts7And8",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "include800Plus",
      "type": "boolean",
      "default": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "sharedCustody",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "preschoolUnavailableExtTo4",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorRkoClaimedPln",
      "type": "money",
      "min": "0",
      "max": "1200000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "withinNurserySchoolYear",
      "type": "boolean",
      "default": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parentStayFeeSharePln",
      "type": "money",
      "min": "0",
      "max": "2000000",
      "default": "575.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "reached20Weeks",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "couple-nursery-1150",
      "kind": "official",
      "values": {
        "householdType": "couple",
        "childAgeMonths": "18",
        "attendsNursery": true,
        "nurseryStayFeePln": "1150.00",
        "nurseryMealFeePln": "350.00",
        "parentAZusBasePln": "6000.00",
        "parentAStatus": "standard",
        "parentBZusBasePln": "4806.00",
        "parentBStatus": "standard",
        "disabilityPts7And8": false,
        "include800Plus": true,
        "sharedCustody": false,
        "preschoolUnavailableExtTo4": false,
        "priorRkoClaimedPln": "0.00",
        "withinNurserySchoolYear": true,
        "parentStayFeeSharePln": "575.00",
        "reached20Weeks": false
      }
    },
    {
      "id": "nursery-cliff-2350",
      "kind": "official",
      "values": {
        "householdType": "couple",
        "childAgeMonths": "20",
        "attendsNursery": true,
        "nurseryStayFeePln": "2350.00",
        "nurseryMealFeePln": "400.00",
        "parentAZusBasePln": "7500.00",
        "parentAStatus": "standard",
        "parentBZusBasePln": "5000.00",
        "parentBStatus": "standard",
        "disabilityPts7And8": false,
        "include800Plus": true,
        "sharedCustody": false,
        "preschoolUnavailableExtTo4": false,
        "priorRkoClaimedPln": "0.00",
        "withinNurserySchoolYear": true,
        "parentStayFeeSharePln": "1175.00",
        "reached20Weeks": false
      }
    },
    {
      "id": "disability-pref-zus",
      "kind": "official",
      "values": {
        "householdType": "couple",
        "childAgeMonths": "15",
        "attendsNursery": true,
        "nurseryStayFeePln": "2100.00",
        "nurseryMealFeePln": "350.00",
        "parentAZusBasePln": "5500.00",
        "parentAStatus": "standard",
        "parentBZusBasePln": "1441.80",
        "parentBStatus": "preferential",
        "disabilityPts7And8": true,
        "include800Plus": true,
        "sharedCustody": false,
        "preschoolUnavailableExtTo4": false,
        "priorRkoClaimedPln": "0.00",
        "withinNurserySchoolYear": true,
        "parentStayFeeSharePln": "1050.00",
        "reached20Weeks": false
      }
    },
    {
      "id": "single-earner-home",
      "kind": "official",
      "values": {
        "householdType": "couple",
        "childAgeMonths": "24",
        "attendsNursery": false,
        "nurseryStayFeePln": "0.00",
        "nurseryMealFeePln": "0.00",
        "parentAZusBasePln": "9000.00",
        "parentAStatus": "standard",
        "parentBZusBasePln": "0.00",
        "parentBStatus": "standard",
        "disabilityPts7And8": false,
        "include800Plus": true,
        "sharedCustody": false,
        "preschoolUnavailableExtTo4": false,
        "priorRkoClaimedPln": "0.00",
        "withinNurserySchoolYear": true,
        "parentStayFeeSharePln": "0.00",
        "reached20Weeks": false
      }
    }
  ],
  "params": {
    "pl2026": {
      "minWageGrosze": "480600",
      "floor50Grosze": "240300",
      "floor30Grosze": "144180",
      "standardCapGrosze": "150000",
      "disabilityCapGrosze": "190000",
      "homeMonthlyGrosze": "50000",
      "homeLifetimeCapGrosze": "1200000",
      "nurseryCeilingGrosze": "220000",
      "rodzina800Grosze": "80000",
      "windowMinMonth": "12",
      "windowMaxMonth": "35",
      "windowEndExclusive": "36",
      "nurseryExtMaxMonth": "47",
      "nurseryExtAge4MaxMonth": "59",
      "nurseryFourMonth": "4",
      "householdMap": {
        "couple": "1",
        "single": "2"
      },
      "statusMap": {
        "standard": "1",
        "preferential": "2",
        "ulga_na_start": "3",
        "krus_uniformed": "4"
      },
      "nurseryMinMonth": "5"
    }
  },
  "nodes": [
    {
      "id": "householdCode",
      "op": "lookup.exact",
      "args": [
        "$p.householdMap",
        "$in.householdType"
      ]
    },
    {
      "id": "isSingleParent",
      "op": "logic.eq",
      "args": [
        "$n.householdCode",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "statusACode",
      "op": "lookup.exact",
      "args": [
        "$p.statusMap",
        "$in.parentAStatus"
      ]
    },
    {
      "id": "statusBCode",
      "op": "lookup.exact",
      "args": [
        "$p.statusMap",
        "$in.parentBStatus"
      ]
    },
    {
      "id": "parentAIsPref",
      "op": "logic.eq",
      "args": [
        "$n.statusACode",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "parentAIsUlga",
      "op": "logic.eq",
      "args": [
        "$n.statusACode",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "parentAIsKrus",
      "op": "logic.eq",
      "args": [
        "$n.statusACode",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "parentBIsPref",
      "op": "logic.eq",
      "args": [
        "$n.statusBCode",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "parentBIsUlga",
      "op": "logic.eq",
      "args": [
        "$n.statusBCode",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "parentBIsKrus",
      "op": "logic.eq",
      "args": [
        "$n.statusBCode",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "parentAEffectiveBaseRaw",
      "op": "logic.if",
      "args": [
        "$n.parentAIsUlga",
        "$p.floor30Grosze",
        "$in.parentAZusBasePln"
      ]
    },
    {
      "id": "parentAEffectiveBaseUnboxed",
      "op": "logic.if",
      "args": [
        "$n.parentAIsKrus",
        "$p.minWageGrosze",
        "$n.parentAEffectiveBaseRaw"
      ]
    },
    {
      "id": "parentAEffectiveBase",
      "op": "math.add",
      "args": [
        "$n.parentAEffectiveBaseUnboxed",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "parentBEffectiveBaseRaw",
      "op": "logic.if",
      "args": [
        "$n.parentBIsUlga",
        "$p.floor30Grosze",
        "$in.parentBZusBasePln"
      ]
    },
    {
      "id": "parentBEffectiveBaseCoupleRaw",
      "op": "logic.if",
      "args": [
        "$n.parentBIsKrus",
        "$p.minWageGrosze",
        "$n.parentBEffectiveBaseRaw"
      ]
    },
    {
      "id": "parentBEffectiveBaseCouple",
      "op": "math.add",
      "args": [
        "$n.parentBEffectiveBaseCoupleRaw",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "parentBEffectiveBase",
      "op": "logic.if",
      "args": [
        "$n.isSingleParent",
        {
          "minor": "0"
        },
        "$n.parentBEffectiveBaseCouple"
      ]
    },
    {
      "id": "combinedZusBaseGrosze",
      "op": "math.add",
      "args": [
        "$n.parentAEffectiveBase",
        "$n.parentBEffectiveBase"
      ]
    },
    {
      "id": "parentAUses30Floor",
      "op": "logic.or",
      "args": [
        "$n.parentAIsPref",
        "$n.parentAIsUlga"
      ]
    },
    {
      "id": "parentBUses30Floor",
      "op": "logic.or",
      "args": [
        "$n.parentBIsPref",
        "$n.parentBIsUlga"
      ]
    },
    {
      "id": "floorAGrosze",
      "op": "logic.if",
      "args": [
        "$n.parentAUses30Floor",
        "$p.floor30Grosze",
        "$p.floor50Grosze"
      ]
    },
    {
      "id": "floorBGrosze",
      "op": "logic.if",
      "args": [
        "$n.parentBUses30Floor",
        "$p.floor30Grosze",
        "$p.floor50Grosze"
      ]
    },
    {
      "id": "parentAMeetsFloor",
      "op": "logic.gte",
      "args": [
        "$n.parentAEffectiveBase",
        "$n.floorAGrosze"
      ]
    },
    {
      "id": "parentBMeetsFloor",
      "op": "logic.gte",
      "args": [
        "$n.parentBEffectiveBase",
        "$n.floorBGrosze"
      ]
    },
    {
      "id": "combinedMeets100",
      "op": "logic.gte",
      "args": [
        "$n.combinedZusBaseGrosze",
        "$p.minWageGrosze"
      ]
    },
    {
      "id": "coupleActivityOk",
      "op": "logic.and",
      "args": [
        "$n.parentAMeetsFloor",
        "$n.parentBMeetsFloor",
        "$n.combinedMeets100"
      ]
    },
    {
      "id": "singleActivityOk",
      "op": "logic.gte",
      "args": [
        "$n.parentAEffectiveBase",
        "$p.minWageGrosze"
      ]
    },
    {
      "id": "activityQualified",
      "op": "logic.if",
      "args": [
        "$n.isSingleParent",
        "$n.singleActivityOk",
        "$n.coupleActivityOk"
      ]
    },
    {
      "id": "capRaw",
      "op": "logic.if",
      "args": [
        "$in.disabilityPts7And8",
        "$p.disabilityCapGrosze",
        "$p.standardCapGrosze"
      ]
    },
    {
      "id": "capGrosze",
      "op": "math.add",
      "args": [
        "$n.capRaw",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "halfCapGrosze",
      "op": "math.divRound",
      "args": [
        "$n.capGrosze",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "ageGe12",
      "op": "logic.gte",
      "args": [
        "$in.childAgeMonths",
        "$p.windowMinMonth"
      ]
    },
    {
      "id": "ageLe35",
      "op": "logic.lte",
      "args": [
        "$in.childAgeMonths",
        "$p.windowMaxMonth"
      ]
    },
    {
      "id": "inWindow12to35",
      "op": "logic.and",
      "args": [
        "$n.ageGe12",
        "$n.ageLe35"
      ]
    },
    {
      "id": "nurseryAgeGe5",
      "op": "logic.gte",
      "args": [
        "$in.childAgeMonths",
        "$p.nurseryMinMonth"
      ]
    },
    {
      "id": "nurseryAgeEq4",
      "op": "logic.eq",
      "args": [
        "$in.childAgeMonths",
        "$p.nurseryFourMonth"
      ]
    },
    {
      "id": "nurseryAge4Reached20w",
      "op": "logic.and",
      "args": [
        "$n.nurseryAgeEq4",
        "$in.reached20Weeks"
      ]
    },
    {
      "id": "nurseryAgeStartOk",
      "op": "logic.or",
      "args": [
        "$n.nurseryAgeGe5",
        "$n.nurseryAge4Reached20w"
      ]
    },
    {
      "id": "nurseryAllow36to47",
      "op": "logic.or",
      "args": [
        "$in.withinNurserySchoolYear",
        "$in.preschoolUnavailableExtTo4"
      ]
    },
    {
      "id": "nurseryAllow48to59",
      "op": "logic.and",
      "args": [
        "$in.preschoolUnavailableExtTo4",
        "$in.withinNurserySchoolYear"
      ]
    },
    {
      "id": "nurseryMaxBeforeExt4",
      "op": "logic.if",
      "args": [
        "$n.nurseryAllow36to47",
        "$p.nurseryExtMaxMonth",
        "$p.windowMaxMonth"
      ]
    },
    {
      "id": "nurseryMaxMonth",
      "op": "logic.if",
      "args": [
        "$n.nurseryAllow48to59",
        "$p.nurseryExtAge4MaxMonth",
        "$n.nurseryMaxBeforeExt4"
      ]
    },
    {
      "id": "nurseryAgeLeMax",
      "op": "logic.lte",
      "args": [
        "$in.childAgeMonths",
        "$n.nurseryMaxMonth"
      ]
    },
    {
      "id": "inNurseryAgeWindow",
      "op": "logic.and",
      "args": [
        "$n.nurseryAgeStartOk",
        "$n.nurseryAgeLeMax"
      ]
    },
    {
      "id": "notInNursery",
      "op": "logic.not",
      "args": [
        "$in.attendsNursery"
      ]
    },
    {
      "id": "workQualIfNonNursery",
      "op": "logic.and",
      "args": [
        "$n.inWindow12to35",
        "$n.activityQualified"
      ]
    },
    {
      "id": "workFullIfNonNursery",
      "op": "logic.if",
      "args": [
        "$n.workQualIfNonNursery",
        "$n.capGrosze",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "workHalfIfNonNursery",
      "op": "math.divRound",
      "args": [
        "$n.workFullIfNonNursery",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "workBenefitIfNonNurseryGrosze",
      "op": "logic.if",
      "args": [
        "$in.sharedCustody",
        "$n.workHalfIfNonNursery",
        "$n.workFullIfNonNursery"
      ]
    },
    {
      "id": "workBenefitGrosze",
      "op": "logic.if",
      "args": [
        "$n.notInNursery",
        "$n.workBenefitIfNonNurseryGrosze",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "feePositive",
      "op": "logic.gt",
      "args": [
        "$in.nurseryStayFeePln",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "feeWithinCeiling",
      "op": "logic.lte",
      "args": [
        "$in.nurseryStayFeePln",
        "$p.nurseryCeilingGrosze"
      ]
    },
    {
      "id": "feeOverCeiling",
      "op": "logic.gt",
      "args": [
        "$in.nurseryStayFeePln",
        "$p.nurseryCeilingGrosze"
      ]
    },
    {
      "id": "nurseryFeeExceedsCeiling",
      "op": "logic.and",
      "args": [
        "$in.attendsNursery",
        "$n.feeOverCeiling"
      ]
    },
    {
      "id": "nurseryEligible",
      "op": "logic.and",
      "args": [
        "$in.attendsNursery",
        "$n.inNurseryAgeWindow",
        "$n.feePositive",
        "$n.feeWithinCeiling"
      ]
    },
    {
      "id": "parentShareClamped",
      "op": "math.min",
      "args": [
        "$in.parentStayFeeSharePln",
        "$in.nurseryStayFeePln"
      ]
    },
    {
      "id": "parentStayFeeShareGrosze",
      "op": "logic.if",
      "args": [
        "$in.sharedCustody",
        "$n.parentShareClamped",
        "$in.nurseryStayFeePln"
      ]
    },
    {
      "id": "nurseryActiveCapGrosze",
      "op": "logic.if",
      "args": [
        "$in.sharedCustody",
        "$n.halfCapGrosze",
        "$n.capGrosze"
      ]
    },
    {
      "id": "nurseryBenefitCapped",
      "op": "math.min",
      "args": [
        "$n.parentStayFeeShareGrosze",
        "$n.nurseryActiveCapGrosze"
      ]
    },
    {
      "id": "nurseryBenefitGrosze",
      "op": "logic.if",
      "args": [
        "$n.nurseryEligible",
        "$n.nurseryBenefitCapped",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "netStayRaw",
      "op": "math.sub",
      "args": [
        "$n.parentStayFeeShareGrosze",
        "$n.nurseryBenefitGrosze"
      ]
    },
    {
      "id": "netStayNonNeg",
      "op": "math.max",
      "args": [
        "$n.netStayRaw",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "parentNetStayFeeGrosze",
      "op": "logic.if",
      "args": [
        "$in.attendsNursery",
        "$n.netStayNonNeg",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "mealShareHalf",
      "op": "math.divRound",
      "args": [
        "$in.nurseryMealFeePln",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "parentMealShareGrosze",
      "op": "logic.if",
      "args": [
        "$in.sharedCustody",
        "$n.mealShareHalf",
        "$in.nurseryMealFeePln"
      ]
    },
    {
      "id": "activeMealFeeGrosze",
      "op": "logic.if",
      "args": [
        "$in.attendsNursery",
        "$n.parentMealShareGrosze",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "parentTotalNurseryCostGrosze",
      "op": "math.add",
      "args": [
        "$n.parentNetStayFeeGrosze",
        "$n.activeMealFeeGrosze"
      ]
    },
    {
      "id": "remainingHomeCapRaw",
      "op": "math.sub",
      "args": [
        "$p.homeLifetimeCapGrosze",
        "$in.priorRkoClaimedPln"
      ]
    },
    {
      "id": "remainingHomeCapGrosze",
      "op": "math.max",
      "args": [
        "$n.remainingHomeCapRaw",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "homeCapPositive",
      "op": "logic.gt",
      "args": [
        "$n.remainingHomeCapGrosze",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "homeEligible",
      "op": "logic.and",
      "args": [
        "$n.inWindow12to35",
        "$n.homeCapPositive"
      ]
    },
    {
      "id": "homeMonthlyRaw",
      "op": "math.min",
      "args": [
        "$p.homeMonthlyGrosze",
        "$n.remainingHomeCapGrosze"
      ]
    },
    {
      "id": "homeFullGrosze",
      "op": "logic.if",
      "args": [
        "$n.homeEligible",
        "$n.homeMonthlyRaw",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "homeHalfGrosze",
      "op": "math.divRound",
      "args": [
        "$n.homeFullGrosze",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "homeBenefitGrosze",
      "op": "logic.if",
      "args": [
        "$in.sharedCustody",
        "$n.homeHalfGrosze",
        "$n.homeFullGrosze"
      ]
    },
    {
      "id": "rodzina800Raw",
      "op": "logic.if",
      "args": [
        "$in.include800Plus",
        "$p.rodzina800Grosze",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "rodzina800Full",
      "op": "math.add",
      "args": [
        "$n.rodzina800Raw",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "rodzina800Half",
      "op": "math.divRound",
      "args": [
        "$n.rodzina800Full",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "rodzina800Grosze",
      "op": "logic.if",
      "args": [
        "$in.sharedCustody",
        "$n.rodzina800Half",
        "$n.rodzina800Full"
      ]
    },
    {
      "id": "maxWorkNursery",
      "op": "math.max",
      "args": [
        "$n.workBenefitGrosze",
        "$n.nurseryBenefitGrosze"
      ]
    },
    {
      "id": "bestTrackBenefitGrosze",
      "op": "math.max",
      "args": [
        "$n.maxWorkNursery",
        "$n.homeBenefitGrosze"
      ]
    },
    {
      "id": "anyTrackPositive",
      "op": "logic.gt",
      "args": [
        "$n.bestTrackBenefitGrosze",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "nurseryPositive",
      "op": "logic.gt",
      "args": [
        "$n.nurseryBenefitGrosze",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "nurseryGeWork",
      "op": "logic.gte",
      "args": [
        "$n.nurseryBenefitGrosze",
        "$n.workBenefitGrosze"
      ]
    },
    {
      "id": "nurseryGeHome",
      "op": "logic.gte",
      "args": [
        "$n.nurseryBenefitGrosze",
        "$n.homeBenefitGrosze"
      ]
    },
    {
      "id": "nurseryWinsAll",
      "op": "logic.and",
      "args": [
        "$n.nurseryPositive",
        "$n.nurseryGeWork",
        "$n.nurseryGeHome"
      ]
    },
    {
      "id": "workPositive",
      "op": "logic.gt",
      "args": [
        "$n.workBenefitGrosze",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "workGeNursery",
      "op": "logic.gte",
      "args": [
        "$n.workBenefitGrosze",
        "$n.nurseryBenefitGrosze"
      ]
    },
    {
      "id": "workGeHome",
      "op": "logic.gte",
      "args": [
        "$n.workBenefitGrosze",
        "$n.homeBenefitGrosze"
      ]
    },
    {
      "id": "workWinsAll",
      "op": "logic.and",
      "args": [
        "$n.workPositive",
        "$n.workGeNursery",
        "$n.workGeHome"
      ]
    },
    {
      "id": "nurseryOrHomeCode",
      "op": "logic.if",
      "args": [
        "$n.nurseryWinsAll",
        {
          "int": "2"
        },
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "bestTrackCodeNonZero",
      "op": "logic.if",
      "args": [
        "$n.workWinsAll",
        {
          "int": "1"
        },
        "$n.nurseryOrHomeCode"
      ]
    },
    {
      "id": "bestTrackCode",
      "op": "logic.if",
      "args": [
        "$n.anyTrackPositive",
        "$n.bestTrackCodeNonZero",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "totalMonthlySupportGrosze",
      "op": "math.add",
      "args": [
        "$n.bestTrackBenefitGrosze",
        "$n.rodzina800Grosze"
      ]
    },
    {
      "id": "ageFloor12",
      "op": "math.max",
      "args": [
        "$in.childAgeMonths",
        "$p.windowMinMonth"
      ]
    },
    {
      "id": "remMonthsRaw",
      "op": "math.sub",
      "args": [
        "$p.windowEndExclusive",
        "$n.ageFloor12"
      ]
    },
    {
      "id": "remainingWindowMonths",
      "op": "math.max",
      "args": [
        "$n.remMonthsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "homeProjUnbounded",
      "op": "math.mul",
      "args": [
        "$n.homeBenefitGrosze",
        "$n.remainingWindowMonths"
      ]
    },
    {
      "id": "remainingHomeCapHalf",
      "op": "math.divRound",
      "args": [
        "$n.remainingHomeCapGrosze",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "activeRemainingHomeCap",
      "op": "logic.if",
      "args": [
        "$in.sharedCustody",
        "$n.remainingHomeCapHalf",
        "$n.remainingHomeCapGrosze"
      ]
    },
    {
      "id": "homeRemainingTotalGrosze",
      "op": "math.min",
      "args": [
        "$n.homeProjUnbounded",
        "$n.activeRemainingHomeCap"
      ]
    }
  ],
  "outputs": [
    {
      "id": "capGrosze",
      "ref": "$n.capGrosze",
      "type": "money"
    },
    {
      "id": "activityQualified",
      "ref": "$n.activityQualified",
      "type": "boolean"
    },
    {
      "id": "combinedZusBaseGrosze",
      "ref": "$n.combinedZusBaseGrosze",
      "type": "money"
    },
    {
      "id": "workBenefitGrosze",
      "ref": "$n.workBenefitGrosze",
      "type": "money"
    },
    {
      "id": "workBenefitIfNonNurseryGrosze",
      "ref": "$n.workBenefitIfNonNurseryGrosze",
      "type": "money"
    },
    {
      "id": "nurseryFeeExceedsCeiling",
      "ref": "$n.nurseryFeeExceedsCeiling",
      "type": "boolean"
    },
    {
      "id": "nurseryBenefitGrosze",
      "ref": "$n.nurseryBenefitGrosze",
      "type": "money"
    },
    {
      "id": "parentStayFeeShareGrosze",
      "ref": "$n.parentStayFeeShareGrosze",
      "type": "money"
    },
    {
      "id": "parentNetStayFeeGrosze",
      "ref": "$n.parentNetStayFeeGrosze",
      "type": "money"
    },
    {
      "id": "parentTotalNurseryCostGrosze",
      "ref": "$n.parentTotalNurseryCostGrosze",
      "type": "money"
    },
    {
      "id": "remainingHomeCapGrosze",
      "ref": "$n.remainingHomeCapGrosze",
      "type": "money"
    },
    {
      "id": "homeBenefitGrosze",
      "ref": "$n.homeBenefitGrosze",
      "type": "money"
    },
    {
      "id": "rodzina800Grosze",
      "ref": "$n.rodzina800Grosze",
      "type": "money"
    },
    {
      "id": "bestTrackCode",
      "ref": "$n.bestTrackCode",
      "type": "integer"
    },
    {
      "id": "bestTrackBenefitGrosze",
      "ref": "$n.bestTrackBenefitGrosze",
      "type": "money"
    },
    {
      "id": "totalMonthlySupportGrosze",
      "ref": "$n.totalMonthlySupportGrosze",
      "type": "money"
    },
    {
      "id": "remainingWindowMonths",
      "ref": "$n.remainingWindowMonths",
      "type": "integer"
    },
    {
      "id": "homeRemainingTotalGrosze",
      "ref": "$n.homeRemainingTotalGrosze",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalMonthlySupportGrosze",
          "bestTrackBenefitGrosze",
          "rodzina800Grosze",
          "parentNetStayFeeGrosze"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "pl-01-default-couple-nursery-1150",
      "pl-02-nursery-cliff-2350-disqualified",
      "pl-03-disability-1900-pref-zus-30pct",
      "pl-04-single-earner-couple-home-500",
      "pl-05-early-nursery-8m-single-pref-zus",
      "pl-06-nursery-ceiling-exact-2200",
      "pl-07-nursery-ceiling-2200-01-cliff",
      "pl-08-work-track-babciowe-couple-exact-50-50",
      "pl-09-work-track-couple-1-grosz-below-50pct",
      "pl-10-work-track-couple-pref-30pct-below-100pct-combined",
      "pl-11-work-track-couple-pref-30pct-plus-std-exact-100pct",
      "pl-12-work-track-couple-pref-1-grosz-below-30pct",
      "pl-13-ulga-na-start-imputed-30pct-couple",
      "pl-14-krus-uniformed-100pct-deemed",
      "pl-15-single-parent-exact-4806-qualifies",
      "pl-16-single-parent-4805-99-fails",
      "pl-17-single-parent-ulga-na-start-fails-100pct",
      "pl-18-age-11m-no-nursery-only-800plus",
      "pl-19-age-35m-last-eligible-month",
      "pl-20-age-36m-without-ext-zero",
      "pl-21-age-40m-with-preschool-unavailable-ext4",
      "pl-22-shared-custody-work-1500-split-750",
      "pl-23-shared-custody-nursery-fee-share-cap-art15-8",
      "pl-24-shared-custody-nursery-disability-950-cap",
      "pl-25-prior-rko-11700-caps-home-at-300",
      "pl-26-prior-rko-12000-exhausted",
      "pl-27-low-nursery-fee-350-vs-home-500",
      "pl-28-without-800plus-toggle-off",
      "pl-29-single-ulga-residual-6000-fails",
      "pl-30-nursery-4m-under-20-weeks-ineligible",
      "pl-31-age-36m-after-school-year-zero",
      "pl-32-shared-custody-unequal-fee-share-300",
      "pl-33-nursery-4m-reached-20-weeks-eligible",
      "pl-34-nursery-48m-extended-school-year-eligible"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
