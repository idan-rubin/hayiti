// The map layers use the same global library in the hosted and portable builds.
import * as maplibregl from 'maplibre-gl';
Object.assign(globalThis, { maplibregl });
