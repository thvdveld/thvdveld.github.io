import texts from '../text';

// Energy for one DIO packet, as shares of the packet without GHC. From section 5.2 and 6 of the paper:
// 250 kbit/s: processing +205.5 uJ (+164%), sending -84.95 uJ (-25%), so 125.3 + 339.8 becomes 330.8 + 254.9.
// 10 kbit/s: 128 uJ + 7.66 mJ becomes 332 uJ + 5.72 mJ.
//
// The other bars are estimates. GHC adds 205.5 uJ (204 uJ in the calculation for 10 kbit/s) to the processing. That is
// multiplied by the cycles of the new version / those of the version in the paper, for the DIO in figure 9 of RFC 7400.
// The cycles are from ghc/tools/cortex-m-bench: an emulated Cortex-M4, opt-level 3, packet longer_rpl.
export const initialCycles = 104587;

export default function getMeasurements(lang) {
  const t = texts[lang];
  // [name, meaning, cycles, flash more than the version in the paper, RAM on the stack], also from that emulator
  const versions = [
    [t.twoByteSearch, t.looksForTwoBytesAt, 26876, 4016, 344],
    [t.stopEarly, t.endsTheSearchWhenNothing, 23414, 4084, 344],
    [t.fourBytesAtATime, t.searchesInStepsOfFour, 18243, 4060, 336],
    [t.fineTuning, t.smallChangesToTheSame, 16951, 3780, 336],
    [t.hashTable, t.remembersWhereEachPairOf, 11589, 4292, 1016],
  ];
  const faster = (cycles, own, added, radio, total) => [(own + added * cycles / initialCycles) / total * 100, radio / total * 100];
  const onFast = cycles => faster(cycles, 125.3, 205.5, 254.9, 465.1);
  const onSlow = cycles => faster(cycles, 128, 204, 5720, 7788);
  const fastest = versions[versions.length - 1][2];
  const energy = [
    { name: t.fastRadio250KbitS, how: t.measured, result: t.inThePaperGHCCost, bars: [[26.9, 73.1], [71.1, 54.8]].concat([onFast(fastest)]) },
    { name: t.slowRadio10KbitS, how: t.calculated, result: t.inThePaperGHCCost2, bars: [[1.6, 98.4], [4.3, 73.4]].concat([onSlow(fastest)]) },
  ];
  const energyParts = [
    ['orange', t.processorBuildAndCompressThe],
    ['pink', t.radioSendThePacket],
  ];

  return { versions, fastest, energy, energyParts };
}
