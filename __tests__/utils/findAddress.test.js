import { findAddress } from '@/utils/findAddress';

const boston = {
  street: '120 Tremont Street',
  city: 'Boston',
  state: 'MA',
  zipcode: '02108',
};

const allMatched = {
  address_number: 'matched',
  street: 'matched',
  place: 'matched',
  postcode: 'matched',
  region: 'matched',
};

// The parts of Mapbox's answers that are used, as it gave them on 2026-12-31
const answer = (feature_type, match_code) => ({
  features: [
    {
      geometry: { coordinates: [-71.061204, 42.356771] },
      properties: { feature_type, match_code },
    },
  ],
});

const respondWith = (body, status = 200) =>
  global.fetch.mockResolvedValue({
    ok: status === 200,
    status,
    json: async () => body,
  });

describe('findAddress', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    delete global.fetch;
  });

  it('asks Mapbox for the parts of the address', async () => {
    respondWith(answer('address', allMatched));

    await expect(findAddress(boston)).resolves.toEqual({
      longitude: -71.061204,
      latitude: 42.356771,
    });

    const url = new URL(global.fetch.mock.calls[0][0]);
    expect(url.origin + url.pathname).toBe(
      'https://api.mapbox.com/search/geocode/v6/forward'
    );
    expect(Object.fromEntries(url.searchParams)).toEqual({
      address_line1: '120 Tremont Street',
      place: 'Boston',
      region: 'MA',
      postcode: '02108',
      country: 'us',
      language: 'en',
      limit: '1',
      autocomplete: 'false',
      access_token: 'test-mapbox-token',
    });
  });

  it('leaves out the parts that are empty', async () => {
    respondWith(answer('place'));

    await findAddress({ street: '', city: 'Boston', state: 'MA' });

    const { searchParams } = new URL(global.fetch.mock.calls[0][0]);
    expect(searchParams.has('address_line1')).toBe(false);
    expect(searchParams.has('postcode')).toBe(false);
  });

  it.each([
    ['a wrong ZIP code', { postcode: 'unmatched' }],
    ['another name for the city', { place: 'unmatched' }],
  ])('accepts %s', async (_, parts) => {
    respondWith(answer('address', { ...allMatched, ...parts }));

    await expect(findAddress(boston)).resolves.not.toBeNull();
  });

  it.each([
    ['a street of that name in another town', { place: 'unmatched', postcode: 'inferred' }],
    ['the address in another state', { region: 'unmatched' }],
    ['another street', { street: 'unmatched' }],
    ['another number', { address_number: 'unmatched' }],
  ])('does not take %s for the address', async (_, parts) => {
    respondWith(answer('address', { ...allMatched, ...parts }));

    await expect(findAddress(boston)).resolves.toBeNull();
  });

  it('does not take a street without the number for the address', async () => {
    respondWith(answer('street'));

    await expect(findAddress(boston)).resolves.toBeNull();
  });

  it.each([
    ['place', true],
    ['postcode', true],
    ['region', false],
  ])('without a street, a %s is found: %s', async (type, isFound) => {
    respondWith(answer(type));

    const position = await findAddress({ ...boston, street: null });

    expect(position !== null).toBe(isFound);
  });

  it('finds nothing when Mapbox has no answer', async () => {
    respondWith({ features: [] });

    await expect(findAddress(boston)).resolves.toBeNull();
  });

  it('throws when Mapbox refuses', async () => {
    respondWith({ message: 'Not Authorized' }, 401);

    await expect(findAddress(boston)).rejects.toThrow('Mapbox answered 401');
  });
});
