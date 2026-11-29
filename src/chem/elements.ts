/**
 * Element data.
 * Atomic masses: IUPAC abridged / conventional standard atomic weights
 * (CIAAW 2021, as printed in common general-chemistry tables). Values in
 * [brackets] in printed tables (no stable isotope) are given as the mass
 * number of the longest-lived isotope and flagged with `radioactive: true`.
 * These are the same values used by the Module 5 worked examples
 * (H 1.008, O 15.999, Br 79.904).
 */

export type ElementCategory = 'metal' | 'nonmetal' | 'metalloid';

export interface ElementInfo {
  z: number;
  symbol: string;
  name: string;
  mass: number;
  category: ElementCategory;
  group?: number; // IUPAC group 1-18 (undefined for lanthanides/actinides)
  radioactive?: boolean;
}

// [Z, symbol, name, mass, category, group, radioactive?]
type Row = [number, string, string, number, ElementCategory, number | null, boolean?];

const M: ElementCategory = 'metal';
const N: ElementCategory = 'nonmetal';
const D: ElementCategory = 'metalloid';

const ROWS: Row[] = [
  [1, 'H', 'Hydrogen', 1.008, N, 1],
  [2, 'He', 'Helium', 4.0026, N, 18],
  [3, 'Li', 'Lithium', 6.94, M, 1],
  [4, 'Be', 'Beryllium', 9.0122, M, 2],
  [5, 'B', 'Boron', 10.81, D, 13],
  [6, 'C', 'Carbon', 12.011, N, 14],
  [7, 'N', 'Nitrogen', 14.007, N, 15],
  [8, 'O', 'Oxygen', 15.999, N, 16],
  [9, 'F', 'Fluorine', 18.998, N, 17],
  [10, 'Ne', 'Neon', 20.180, N, 18],
  [11, 'Na', 'Sodium', 22.990, M, 1],
  [12, 'Mg', 'Magnesium', 24.305, M, 2],
  [13, 'Al', 'Aluminum', 26.982, M, 13],
  [14, 'Si', 'Silicon', 28.085, D, 14],
  [15, 'P', 'Phosphorus', 30.974, N, 15],
  [16, 'S', 'Sulfur', 32.06, N, 16],
  [17, 'Cl', 'Chlorine', 35.45, N, 17],
  [18, 'Ar', 'Argon', 39.95, N, 18],
  [19, 'K', 'Potassium', 39.098, M, 1],
  [20, 'Ca', 'Calcium', 40.078, M, 2],
  [21, 'Sc', 'Scandium', 44.956, M, 3],
  [22, 'Ti', 'Titanium', 47.867, M, 4],
  [23, 'V', 'Vanadium', 50.942, M, 5],
  [24, 'Cr', 'Chromium', 51.996, M, 6],
  [25, 'Mn', 'Manganese', 54.938, M, 7],
  [26, 'Fe', 'Iron', 55.845, M, 8],
  [27, 'Co', 'Cobalt', 58.933, M, 9],
  [28, 'Ni', 'Nickel', 58.693, M, 10],
  [29, 'Cu', 'Copper', 63.546, M, 11],
  [30, 'Zn', 'Zinc', 65.38, M, 12],
  [31, 'Ga', 'Gallium', 69.723, M, 13],
  [32, 'Ge', 'Germanium', 72.630, D, 14],
  [33, 'As', 'Arsenic', 74.922, D, 15],
  [34, 'Se', 'Selenium', 78.971, N, 16],
  [35, 'Br', 'Bromine', 79.904, N, 17],
  [36, 'Kr', 'Krypton', 83.798, N, 18],
  [37, 'Rb', 'Rubidium', 85.468, M, 1],
  [38, 'Sr', 'Strontium', 87.62, M, 2],
  [39, 'Y', 'Yttrium', 88.906, M, 3],
  [40, 'Zr', 'Zirconium', 91.224, M, 4],
  [41, 'Nb', 'Niobium', 92.906, M, 5],
  [42, 'Mo', 'Molybdenum', 95.95, M, 6],
  [43, 'Tc', 'Technetium', 97, M, 7, true],
  [44, 'Ru', 'Ruthenium', 101.07, M, 8],
  [45, 'Rh', 'Rhodium', 102.91, M, 9],
  [46, 'Pd', 'Palladium', 106.42, M, 10],
  [47, 'Ag', 'Silver', 107.868, M, 11],
  [48, 'Cd', 'Cadmium', 112.414, M, 12],
  [49, 'In', 'Indium', 114.82, M, 13],
  [50, 'Sn', 'Tin', 118.710, M, 14],
  [51, 'Sb', 'Antimony', 121.76, D, 15],
  [52, 'Te', 'Tellurium', 127.60, D, 16],
  [53, 'I', 'Iodine', 126.904, N, 17],
  [54, 'Xe', 'Xenon', 131.29, N, 18],
  [55, 'Cs', 'Cesium', 132.905, M, 1],
  [56, 'Ba', 'Barium', 137.327, M, 2],
  [57, 'La', 'Lanthanum', 138.91, M, null],
  [58, 'Ce', 'Cerium', 140.12, M, null],
  [59, 'Pr', 'Praseodymium', 140.91, M, null],
  [60, 'Nd', 'Neodymium', 144.24, M, null],
  [61, 'Pm', 'Promethium', 145, M, null, true],
  [62, 'Sm', 'Samarium', 150.36, M, null],
  [63, 'Eu', 'Europium', 151.96, M, null],
  [64, 'Gd', 'Gadolinium', 157.25, M, null],
  [65, 'Tb', 'Terbium', 158.93, M, null],
  [66, 'Dy', 'Dysprosium', 162.50, M, null],
  [67, 'Ho', 'Holmium', 164.93, M, null],
  [68, 'Er', 'Erbium', 167.26, M, null],
  [69, 'Tm', 'Thulium', 168.93, M, null],
  [70, 'Yb', 'Ytterbium', 173.05, M, null],
  [71, 'Lu', 'Lutetium', 174.97, M, 3],
  [72, 'Hf', 'Hafnium', 178.49, M, 4],
  [73, 'Ta', 'Tantalum', 180.95, M, 5],
  [74, 'W', 'Tungsten', 183.84, M, 6],
  [75, 'Re', 'Rhenium', 186.21, M, 7],
  [76, 'Os', 'Osmium', 190.23, M, 8],
  [77, 'Ir', 'Iridium', 192.22, M, 9],
  [78, 'Pt', 'Platinum', 195.084, M, 10],
  [79, 'Au', 'Gold', 196.967, M, 11],
  [80, 'Hg', 'Mercury', 200.592, M, 12],
  [81, 'Tl', 'Thallium', 204.38, M, 13],
  [82, 'Pb', 'Lead', 207.2, M, 14],
  [83, 'Bi', 'Bismuth', 208.980, M, 15],
  [84, 'Po', 'Polonium', 209, M, 16, true],
  [85, 'At', 'Astatine', 210, D, 17, true],
  [86, 'Rn', 'Radon', 222, N, 18, true],
  [87, 'Fr', 'Francium', 223, M, 1, true],
  [88, 'Ra', 'Radium', 226, M, 2, true],
  [89, 'Ac', 'Actinium', 227, M, null, true],
  [90, 'Th', 'Thorium', 232.04, M, null],
  [91, 'Pa', 'Protactinium', 231.04, M, null],
  [92, 'U', 'Uranium', 238.03, M, null],
  [93, 'Np', 'Neptunium', 237, M, null, true],
  [94, 'Pu', 'Plutonium', 244, M, null, true],
  [95, 'Am', 'Americium', 243, M, null, true],
  [96, 'Cm', 'Curium', 247, M, null, true],
  [97, 'Bk', 'Berkelium', 247, M, null, true],
  [98, 'Cf', 'Californium', 251, M, null, true],
  [99, 'Es', 'Einsteinium', 252, M, null, true],
  [100, 'Fm', 'Fermium', 257, M, null, true],
  [101, 'Md', 'Mendelevium', 258, M, null, true],
  [102, 'No', 'Nobelium', 259, M, null, true],
  [103, 'Lr', 'Lawrencium', 262, M, 3, true],
  [104, 'Rf', 'Rutherfordium', 267, M, 4, true],
  [105, 'Db', 'Dubnium', 268, M, 5, true],
  [106, 'Sg', 'Seaborgium', 269, M, 6, true],
  [107, 'Bh', 'Bohrium', 270, M, 7, true],
  [108, 'Hs', 'Hassium', 269, M, 8, true],
  [109, 'Mt', 'Meitnerium', 278, M, 9, true],
  [110, 'Ds', 'Darmstadtium', 281, M, 10, true],
  [111, 'Rg', 'Roentgenium', 282, M, 11, true],
  [112, 'Cn', 'Copernicium', 285, M, 12, true],
  [113, 'Nh', 'Nihonium', 286, M, 13, true],
  [114, 'Fl', 'Flerovium', 289, M, 14, true],
  [115, 'Mc', 'Moscovium', 290, M, 15, true],
  [116, 'Lv', 'Livermorium', 293, M, 16, true],
  [117, 'Ts', 'Tennessine', 294, D, 17, true],
  [118, 'Og', 'Oganesson', 294, N, 18, true],
];

export const ELEMENTS: ElementInfo[] = ROWS.map(([z, symbol, name, mass, category, group, radioactive]) => ({
  z,
  symbol,
  name,
  mass,
  category,
  group: group ?? undefined,
  radioactive: radioactive ?? false,
}));

export const ELEMENT_MAP: Record<string, ElementInfo> = Object.fromEntries(
  ELEMENTS.map((e) => [e.symbol, e]),
);

export function getElement(symbol: string): ElementInfo | undefined {
  return ELEMENT_MAP[symbol];
}

export function isMetal(symbol: string): boolean {
  return ELEMENT_MAP[symbol]?.category === 'metal';
}

/** Elements that exist as diatomic molecules in their standard state. */
export const DIATOMIC = ['H', 'N', 'O', 'F', 'Cl', 'Br', 'I'];
/** Halogens in decreasing reactivity (Module 5: F > Cl > Br > I). */
export const HALOGEN_SERIES = ['F', 'Cl', 'Br', 'I'];

/** Standard-state physical form of elements at 25 °C, 1 atm. */
export function elementStandardState(symbol: string): 's' | 'l' | 'g' {
  if (['H', 'N', 'O', 'F', 'Cl', 'He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'].includes(symbol)) return 'g';
  if (symbol === 'Br' || symbol === 'Hg') return 'l';
  return 's';
}

/** Standard molecular formula for an element as it is written in equations. */
export function elementFormula(symbol: string): string {
  if (DIATOMIC.includes(symbol)) return `${symbol}2`;
  return symbol; // P and S are written as P / S (P4, S8 are also accepted as input)
}
