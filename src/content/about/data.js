// The numbers and the drawings of this page. The template of the page says where they go.
import texts from './text';

/** @returns {any} */
export default function getData(lang) {
  const t = texts[lang];

  // Oldest first. The last paper is shown larger.
  const publications = [
    { year: 2020, papers: [
      { title: 'Lightweight PUF based authentication scheme for fog architecture', doi: '10.1007/s11276-020-02491-0', summary: t.devicesProveWhoTheyAre, journal: 'Wireless Networks', authors: 'R. De Smet, T. Vandervelden, K. Steenhaut & A. Braeken', colour: 'purple' },
    ] },
    { year: 2021, papers: [] },
    { year: 2022, papers: [
      { title: 'Symmetric-key-based authentication among the nodes in a WSAN', doi: '10.3390/s22041403', summary: t.sensorsAndActuatorsCheckEach, journal: 'Sensors', authors: 'T. Vandervelden, R. De Smet, K. Steenhaut & A. Braeken', colour: 'purple' },
      { title: 'Circuitree: A Datalog Reasoner in Zero-Knowledge', doi: '10.1109/access.2022.3153366', summary: t.proveThatAConclusionFollows, journal: 'IEEE Access', authors: 'T. Godden, R. De Smet, C. Debruyne, T. Vandervelden, K. Steenhaut & A. Braeken', colour: 'purple' },
      { title: 'SHA3 and Keccak variants computation speeds on constrained devices', doi: '10.1016/j.future.2021.09.042', summary: t.howFastIsSHA3, journal: 'Future Generation Computer Systems', authors: 'T. Vandervelden, R. De Smet, K. Steenhaut & A. Braeken', colour: 'purple' },
    ] },
    { year: 2023, papers: [
      { title: 'Evaluation of 6LoWPAN Generic Header Compression in the Context of a RPL Network', doi: '10.3390/s24010073', summary: t.compressingControlPacketsSaves11, journal: 'Sensors', authors: 'T. Vandervelden, D. Deac, R. Van Glabbeek, R. De Smet, A. Braeken & K. Steenhaut', colour: 'pink' },
    ] },
    { year: 2024, papers: [
      { title: 'Overview of embedded Rust Operating Systems and Frameworks', doi: '10.3390/s24175818', summary: t.whichOperatingSystemsForSmall, journal: 'Sensors', authors: 'T. Vandervelden, R. De Smet, D. Deac, K. Steenhaut & A. Braeken', colour: 'orange', lead: true },
    ] },
  ];
  const authors = names => names.replace('&', '&amp;')
    .replace('T. Vandervelden', '<b>T. Vandervelden</b>')
    .replace('R. De Smet', '<a class="author" href="https://rubdos.be">R. De Smet</a>');
  const theses = [
    { class: 'phd purple', title: 'Rust-based Internet of Things: a network protocol and security perspective', years: '2019–2025', degree: t.phD, field: t.engineeringSciences },
    { class: 'master orange', title: 'FPGA-based acoustic beamforming emulation', years: '2018–2019', degree: 'Master', field: t.embeddedSystems },
    { class: 'bachelor yellow', title: 'Firmware for a PCB milling machine', years: '2015–2018', degree: 'Bachelor', field: t.electronicsICT },
  ];
  // Size says how well: large, medium or small. Core skills get a dark pill.
  const skills = [
    { title: t.languages, colour: 'yellow', items: [
      { size: 'large', core: true, name: 'Rust' },
      { size: 'large', name: 'C' },
      { size: 'medium', name: 'Python' },
      { size: 'medium', name: 'C++' },
      { size: 'small', name: 'C#' },
      { size: 'small', name: 'Java' },
    ] },
    { title: t.embedded, colour: 'orange', items: [
      { size: 'large', core: true, name: 'ARM', detail: 'Cortex-M' },
      { size: 'large', name: t.hardwareAbstraction, detail: 'cc2538-hal' },
      { size: 'medium', name: 'FPGA', detail: 'VHDL' },
    ] },
    { title: t.networking, colour: 'pink', items: [
      { size: 'large', core: true, name: 'TCP/IP', detail: 'smoltcp' },
      { size: 'large', core: true, name: '6LoWPAN', detail: 'smoltcp' },
      { size: 'large', name: 'IEEE 802.15.4', detail: 'dot15d4' },
      { size: 'large', name: 'IPv6' },
      { size: 'medium', name: t.routing, detail: 'RPL' },
      { size: 'medium', name: 'Transport', detail: 'UDP' },
    ] },
    { title: t.security, colour: 'purple', items: [
      { size: 'large', core: true, name: t.cryptography },
      { size: 'large', name: t.authentication },
      { size: 'medium', name: 'Hash', detail: 'SHA-3' },
      { size: 'medium', name: 'Hash', detail: 'Keccak' },
      { size: 'small', name: 'Physical unclonable functions' },
      { size: 'small', name: 'Zero-knowledge proofs' },
      { size: 'medium', name: 'Fuzzing' },
    ] },
    { title: t.tools, colour: 'blue', items: [
      { size: 'large', name: 'Linux' },
      { size: 'large', name: 'Git' },
      { size: 'large', name: 'Debug', detail: 'probe-rs' },
      { size: 'medium', name: 'Debug', detail: 'GDB' },
      { size: 'medium', name: 'Debug', detail: 'OpenOCD' },
      { size: 'medium', name: t.network, detail: 'Wireshark' },
      { size: 'medium', name: 'Lab', detail: t.logicAnalyser },
      { size: 'medium', name: 'Lab', detail: t.oscilloscope },
      { size: 'medium', name: 'CI/CD' },
    ] },
    { title: t.writingAndSpeaking, colour: 'green', items: [
      { size: 'large', name: t.dutch, detail: t.native },
      { size: 'large', name: t.french, detail: t.fluent },
      { size: 'large', name: t.english, detail: t.fluent },
      { size: 'large', name: 'Typst' },
      { size: 'medium', name: t.scientificPapers, detail: t.n6Published },
      { size: 'medium', name: t.teaching },
    ] },
  ];

  return {
    publications, authors, theses, skills,
  };
}
