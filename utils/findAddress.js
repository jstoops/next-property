const GEOCODER = 'https://api.mapbox.com/search/geocode/v6/forward';

/**
 * Whether what Mapbox found is what was asked for.
 *
 * It answers with the nearest thing it knows: a street of the same name in
 * another town, or another street in the same town. A pin in the wrong place is
 * worse than none.
 */
const isTheAddress = ({ feature_type: type, match_code: match }, street) => {
  // Only a town or ZIP code was given, so that is as near as it gets
  if (!street) return ['place', 'locality', 'postcode'].includes(type);

  const matched = (part) => match?.[part] === 'matched';

  return (
    matched('address_number') &&
    matched('street') &&
    matched('region') &&
    (matched('place') || matched('postcode'))
  );
};

/**
 * Looks up where an address in the US is, with Mapbox.
 *
 * @param {Object} location - A property's street, city, state and zipcode.
 * @returns {Promise<{longitude: number, latitude: number} | null>} Its
 * position, or null if there is no such address. Throws if Mapbox can't be
 * reached or refuses to answer.
 */
export const findAddress = async ({ street, city, state, zipcode }) => {
  const query = new URLSearchParams({
    country: 'us',
    language: 'en',
    limit: '1',
    autocomplete: 'false',
    access_token: process.env.NEXT_PUBLIC_MAPBOX_TOKEN,
  });

  Object.entries({
    address_line1: street,
    place: city,
    region: state,
    postcode: zipcode,
  }).forEach(([part, value]) => {
    if (value) query.set(part, value);
  });

  const response = await fetch(`${GEOCODER}?${query}`);

  if (!response.ok) {
    throw new Error(`Mapbox answered ${response.status}`);
  }

  const { features } = await response.json();
  const [found] = features;

  if (!found || !isTheAddress(found.properties, street)) return null;

  const [longitude, latitude] = found.geometry.coordinates;

  return { longitude, latitude };
};
