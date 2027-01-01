'use client';
import { useEffect, useState } from 'react';
import 'mapbox-gl/dist/mapbox-gl.css';
import Map, { Marker } from 'react-map-gl/mapbox';
import Image from 'next/image';
import pin from '@/assets/images/pin.svg';
import { findAddress } from '@/utils/findAddress';
import Spinner from './Spinner';

const PropertyMap = ({ property }) => {
  const [position, setPosition] = useState(null);
  const [problem, setProblem] = useState(null);

  useEffect(() => {
    const fetchCoords = async () => {
      try {
        const found = await findAddress(property.location);

        if (found) {
          setPosition(found);
        } else {
          setProblem("We couldn't find this address on the map");
        }
      } catch (error) {
        console.error(error);
        setProblem("The map isn't available right now");
      }
    };

    fetchCoords();
  }, [property.location]);

  const handleMapError = ({ error }) => {
    console.error(error);

    // The token is refused. Other errors, like one missing tile, don't matter
    if ([401, 403].includes(error?.status)) {
      setProblem("The map isn't available right now");
    }
  };

  if (problem) return <div className='text-xl'>{problem}</div>;

  if (!position) return <Spinner loading />;

  return (
    <Map
      mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
      mapLib={import('mapbox-gl')}
      initialViewState={{ ...position, zoom: 15 }}
      style={{ width: '100%', height: 500 }}
      mapStyle='mapbox://styles/mapbox/streets-v9'
      onError={handleMapError}
    >
      <Marker {...position} anchor='bottom'>
        <Image src={pin} alt='location' width={40} height={40} />
      </Marker>
    </Map>
  );
};

export default PropertyMap;
