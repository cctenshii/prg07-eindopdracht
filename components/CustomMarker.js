import React from 'react';
import {Marker} from 'react-native-maps';

export default function CustomMarker({hotspot}) {
    return (
        <Marker
            coordinate={{
                latitude: Number(hotspot.latitude),
                longitude: Number(hotspot.longitude)
            }}
            title={hotspot.title}
            description={hotspot.description}
        />
    );
}