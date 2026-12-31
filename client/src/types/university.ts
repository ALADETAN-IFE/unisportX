/**
 * Country option resolved from Wikidata SPARQL.
 */
export interface CountryOption {
  id: string;
  name: string;
}

/**
 * University option returned by the HipoLabs proxy endpoint.
 */
export interface UniversityOption {
  name: string;
  web_pages: string[];
}

/**
 * Single binding row from Wikidata SPARQL JSON results.
 */
export interface WikidataCountryBinding {
  country: { value: string };
  countryLabel?: { value: string };
}
