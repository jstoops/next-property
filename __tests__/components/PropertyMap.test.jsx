import { act, render, screen } from '@testing-library/react';
import PropertyMap from '@/components/PropertyMap';
import { findAddress } from '@/utils/findAddress';
import { sampleProperty } from '../fixtures';

jest.mock('@/utils/findAddress', () => ({ findAddress: jest.fn() }));

let reportMapError;

jest.mock('react-map-gl/mapbox', () => ({
  __esModule: true,
  default: ({ children, mapboxAccessToken, onError }) => {
    reportMapError = onError;
    return (
      <div data-testid='map' data-token={mapboxAccessToken}>
        {children}
      </div>
    );
  },
  Marker: ({ children, longitude, latitude }) => (
    <div data-testid='marker' data-lng={longitude} data-lat={latitude}>
      {children}
    </div>
  ),
}));

jest.mock('mapbox-gl', () => ({}));

const position = { latitude: 25.76, longitude: -80.19 };

describe('PropertyMap', () => {
  beforeEach(() => {
    findAddress.mockReset();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  it('shows a marker after the address is found', async () => {
    let resolveAddress;
    findAddress.mockReturnValue(
      new Promise((resolve) => {
        resolveAddress = resolve;
      })
    );

    render(<PropertyMap property={sampleProperty} />);

    expect(screen.getByLabelText('Loading Spinner')).toBeInTheDocument();
    expect(findAddress).toHaveBeenCalledWith(sampleProperty.location);

    resolveAddress(position);

    expect(await screen.findByTestId('map')).toHaveAttribute(
      'data-token',
      'test-mapbox-token'
    );
    expect(screen.getByTestId('marker')).toHaveAttribute('data-lat', '25.76');
    expect(screen.getByTestId('marker')).toHaveAttribute('data-lng', '-80.19');
  });

  it('says when the address is not found', async () => {
    findAddress.mockResolvedValue(null);

    render(<PropertyMap property={sampleProperty} />);

    expect(
      await screen.findByText("We couldn't find this address on the map")
    ).toBeInTheDocument();
  });

  it('says when the address cannot be looked up', async () => {
    findAddress.mockRejectedValue(new Error('Mapbox answered 401'));

    render(<PropertyMap property={sampleProperty} />);

    expect(
      await screen.findByText("The map isn't available right now")
    ).toBeInTheDocument();
    expect(console.error).toHaveBeenCalled();
  });

  it('says when the map refuses the token, but not for a lesser error', async () => {
    findAddress.mockResolvedValue(position);
    render(<PropertyMap property={sampleProperty} />);
    await screen.findByTestId('map');

    act(() => reportMapError({ error: { status: 404 } }));
    act(() => reportMapError({}));
    expect(screen.getByTestId('map')).toBeInTheDocument();

    act(() => reportMapError({ error: { status: 403 } }));
    expect(screen.getByText("The map isn't available right now")).toBeInTheDocument();
    expect(screen.queryByTestId('map')).not.toBeInTheDocument();
  });
});
