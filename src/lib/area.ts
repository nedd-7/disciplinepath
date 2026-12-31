/** Where in-person sessions happen: how the zip codes in Boston and the towns around it start. */
const AREA_ZIPS = ["021", "022", "024"];

export const isZip = (zip: string) => /^\d{5}$/.test(zip);
export const inArea = (zip: string) => isZip(zip) && AREA_ZIPS.includes(zip.slice(0, 3));
