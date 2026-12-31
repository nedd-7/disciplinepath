/** Where in-person sessions happen. Kept close, so the coach does not drive far. */
const AREA = [
  "02151", // Revere
  "02152", // Winthrop
  "02150", // Chelsea
  "02149", // Everett
  "02148", // Malden
  "01906", // Saugus
  "01908", // Nahant
  "01901", // Lynn, downtown
  "01905", // West Lynn
  "02128", // East Boston
  "02129", // Charlestown
  // Boston, from the North End down to the South End
  "02108",
  "02109",
  "02110",
  "02111",
  "02113",
  "02114",
  "02116",
  "02118",
  "02199",
  "02201",
  "02203",
  "02222",
];

export const isZip = (zip: string) => /^\d{5}$/.test(zip);
export const inArea = (zip: string) => AREA.includes(zip);
