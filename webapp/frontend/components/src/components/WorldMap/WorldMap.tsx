import React, { useEffect, useRef, useImperativeHandle } from 'react';
import {
  Map as MapGL,
  NavigationControl,
  Marker,
  Popup,
  LngLatBounds,
  type Point,
  type FilterSpecification,
  type LayerSpecification,
  type LngLat,
} from 'maplibre-gl';
import styles from './WorldMap.module.css';
import { choosePopupPlacement, type ScreenPoint } from '../popupPlacement';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { Feature, FeatureCollection, GeoJsonProperties, Geometry, LineString, Position } from 'geojson';
import { COUNTRY_FILL_COLOR, getCountryColor, COUNTRY_OUTLINE_COLOR, ANSWER_SHAPE_COLOR } from './CountryColors';

const INITIAL_VIEW = {
  center: [4, 52.5] as [number, number],
  zoom: 3.6,
};
const NOTHING_FILTER: FilterSpecification = ['==', ['get', 'country'], ''];

const ANSWER_LINE_SOURCE = 'answer-connector-source';
const ANSWER_LINE_LAYER = 'answer-connector-layer';
const ANSWER_SHAPE_SOURCE = 'answer-shape-source';
const ANSWER_SHAPE_FILL_LAYER = 'answer-shape-fill';
const ANSWER_SHAPE_LINE_LAYER = 'answer-shape-line';

const removeAnswerShape = (map: MapGL) => {
  for (const layer of [ANSWER_SHAPE_FILL_LAYER, ANSWER_SHAPE_LINE_LAYER]) {
    if (map.getLayer(layer)) {
      map.removeLayer(layer);
    }
  }
  if (map.getSource(ANSWER_SHAPE_SOURCE)) {
    map.removeSource(ANSWER_SHAPE_SOURCE);
  }
};

// Vse črte oblike, pri območjih so to obrisi
const geometryLines = (geometry: Geometry): Position[][] => {
  switch (geometry.type) {
    case 'LineString':
      return [geometry.coordinates];
    case 'MultiLineString':
    case 'Polygon':
      return geometry.coordinates;
    case 'MultiPolygon':
      return geometry.coordinates.flat();
    case 'GeometryCollection':
      return geometry.geometries.flatMap(geometryLines);
    default:
      return [];
  }
};

// Piksli glede na sredino globusa po premiku. map.project tu ne zadošča, ker se zemljevid še premika.
const globeProjection = (center: LngLat, zoom: number, viewportHeight: number) => {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const centerLat = radians(center.lat);
  const radius = (512 * 2 ** zoom) / (2 * Math.PI * Math.cos(centerLat));
  // Oddaljenost kamere pri privzetem vidnem kotu MapLibre
  const cameraDistance = viewportHeight * 1.5;

  return ([lng, lat]: Position): ScreenPoint => {
    const phi = radians(lat);
    const lambda = radians(lng - center.lng);
    const depth =
      radius * (1 - Math.sin(centerLat) * Math.sin(phi) - Math.cos(centerLat) * Math.cos(phi) * Math.cos(lambda));
    const scale = (radius * cameraDistance) / (cameraDistance + depth);

    return [
      scale * Math.cos(phi) * Math.sin(lambda),
      -scale * (Math.cos(centerLat) * Math.sin(phi) - Math.sin(centerLat) * Math.cos(phi) * Math.cos(lambda)),
    ];
  };
};

type AnswerShape = {
  geometry: Geometry;
  // Povečava, na katero se zemljevid premakne ob prikazu
  zoom: number;
  guess?: LngLat;
};

const answerPopupPlacement = (map: MapGL, card: HTMLElement, shape: AnswerShape, focus: LngLat) => {
  const { clientWidth: width, clientHeight: height } = map.getContainer();
  const toScreen = globeProjection(focus, shape.zoom, height);

  // Velikost okvirčka poznamo šele, ko je v dokumentu
  card.style.position = 'absolute';
  card.style.visibility = 'hidden';
  map.getContainer().append(card);
  const popup = { width: card.offsetWidth, height: card.offsetHeight };
  card.remove();
  card.removeAttribute('style');

  return choosePopupPlacement({
    shape: geometryLines(shape.geometry).map((line) => line.map(toScreen)),
    guess: shape.guess ? toScreen([shape.guess.lng, shape.guess.lat]) : [0, 0],
    popup,
    viewport: { width, height },
  });
};

export interface WorldMapRefHandle {
  remove: (r: Marker | Popup) => void;
  addMarker: (lngLat: LngLat) => Marker | null;
  addPopup: (lngLat: LngLat, content: string) => Popup | null;
  clear: (options?: { keepView?: boolean }) => void;
  highlightCountries: (countries: string[] | null) => void;
  showAnswerLocation: (lngLat: LngLat) => void;
  // Nariše črto ali območje pravilnega odgovora. Kliči pred ostalimi add* metodami, da prevzamejo njegovo barvo.
  showAnswerShape: (geometry: Geometry, focus: LngLat) => void;
  addDottedLine: (start: LngLat, end: LngLat) => void;

  addAnswerMarker: (lngLat: LngLat) => Marker | null;
  addAnswerPopup: (
    lngLat: LngLat,
    locationName: string,
    fact: string,
    distance: string,
    distanceTier: 'good' | 'medium' | 'far',
  ) => Popup | null;
}

export type WorldMapClickEvent = {
  country?: string;
  city?: string;
  point: Point;
  lngLat: LngLat;
};

export type WorldMapDisplay = {
  country?: boolean;
  city?: boolean;
  navigation?: boolean;
};

type MapProps = {
  display?: WorldMapDisplay;
  geojson: FeatureCollection<Geometry, GeoJsonProperties>;

  onLoaded?: () => void;
  onClick?: (data: WorldMapClickEvent) => void;
};

export type WorldMapProps = MapProps &
  Omit<React.ComponentProps<'div'>, keyof MapProps | 'ref'> & {
    ref?: React.Ref<WorldMapRefHandle>;
  };

const updateSymbolVisibility = (map: MapGL, layer: LayerSpecification) => {
  const id = layer.id;

  const shouldHide =
    layer.type === 'symbol' ||
    /^(road|tunnel|bridge|building|aeroway)/.test(id) ||
    /park|protected|national/i.test(id) ||
    id === 'boundary_3' ||
    [
      'landcover_grass',
      'landcover_ice',
      'landcover_wetland',
      'landcover_sand',
      'landuse_pitch',
      'landuse_track',
      'landuse_cemetery',
      'landuse_hospital',
      'landuse_school',
    ].includes(id);

  if (shouldHide) {
    map.setLayoutProperty(id, 'visibility', 'none');
  }
};

const ringArea = (ring: Position[]) =>
  Math.abs(
    ring.reduce((sum, [lng, lat], index) => {
      const [nextLng, nextLat] = ring[(index + 1) % ring.length];
      return sum + lng * nextLat - nextLng * lat;
    }, 0),
  ) / 2;

// Samo največji del države, da čezmorska ozemlja (npr. Francije) ne odmaknejo pogleda iz Evrope
const countryBounds = (feature: Feature<Geometry, GeoJsonProperties>): LngLatBounds | null => {
  const { geometry } = feature;
  if (geometry.type !== 'Polygon' && geometry.type !== 'MultiPolygon') {
    return null;
  }

  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const mainland = polygons.reduce((largest, polygon) =>
    ringArea(polygon[0]) > ringArea(largest[0]) ? polygon : largest,
  );

  const bounds = new LngLatBounds();
  for (const [lng, lat] of mainland[0]) {
    bounds.extend([lng, lat]);
  }

  return bounds;
};

const pointInRing = (point: LngLat, ring: Position[]) => {
  let inside = false;

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];

    if (
      (yi > point.lat) !== (yj > point.lat) &&
      point.lng < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi
    ) {
      inside = !inside;
    }
  }

  return inside;
};

const containsPoint = (
  feature: Feature<Geometry, GeoJsonProperties>,
  point: LngLat,
) => {
  const geometry = feature.geometry;

  if (geometry.type === 'Polygon') {
    return (
      pointInRing(point, geometry.coordinates[0]) &&
      !geometry.coordinates.slice(1).some((ring) => pointInRing(point, ring))
    );
  }

  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates.some(
      (polygon) =>
        pointInRing(point, polygon[0]) &&
        !polygon.slice(1).some((ring) => pointInRing(point, ring)),
    );
  }

  return false;
};

const createMap = (
  container: HTMLDivElement,
  { display, geojson }: MapProps,
  getGeojson: () => FeatureCollection<Geometry, GeoJsonProperties> = () => geojson,
): MapGL => {
  const map = new MapGL({
    container,
    style: 'https://tiles.openfreemap.org/styles/liberty',
    center: INITIAL_VIEW.center,
    zoom: INITIAL_VIEW.zoom,
    minZoom: 3,
    maxZoom: 10,
    dragPan: true,
    scrollZoom: true,
    boxZoom: false,
    doubleClickZoom: false,
    keyboard: false,
    touchZoomRotate: false,
    dragRotate: false,
  });

  map.once('style.load', () => {
    map.setProjection({ type: 'globe' });
  });

  if (display?.navigation) {
    map.addControl(new NavigationControl(), 'top-right');
  }

  map.once('load', () => {
    map.getStyle().layers.forEach((layer) => {
      if (layer.type === 'symbol') {
        const isCityLayer = layer.id.includes('city');
        const isCountryLayer = layer.id.includes('country');

        if (isCityLayer || isCountryLayer) {
          map.setLayoutProperty(layer.id, 'text-font', ['Open Sans Regular', 'Arial Unicode MS Regular']);
        }
      }

      updateSymbolVisibility(map, layer);
    });

    if (map.getLayer('water')) {
      map.setPaintProperty('water', 'fill-color', '#b9ddf0bf');
    }

    map.addSource('data', {
      type: 'geojson',
      data: getGeojson(),
    });

    map.addLayer({
      id: 'data-layer',
      type: 'fill',
      source: 'data',
      paint: {
        'fill-color': COUNTRY_FILL_COLOR,
        'fill-opacity': 0.38,
      },
    }, 'water');

    map.addLayer({
      id: 'country-outlines',
      type: 'line',
      source: 'data',
      paint: {
        'line-color': COUNTRY_OUTLINE_COLOR,
        'line-width': 1.7,
        'line-opacity': 0.85,
      },
    });

    map.addLayer({
      id: 'highlight-fill',
      type: 'fill',
      source: 'data',
      filter: NOTHING_FILTER,
      paint: {
        'fill-color': COUNTRY_FILL_COLOR,
        'fill-opacity': 0.73,
      },
    });

    map.addLayer({
      id: 'highlight-line',
      type: 'line',
      source: 'data',
      filter: NOTHING_FILTER,
      paint: {
        'line-color': COUNTRY_OUTLINE_COLOR,
        'line-width': 3.7,
        'line-opacity': 0.95,
      },
    });
  });

  return map;
};

const WorldMap = ({ ref, ...props }: WorldMapProps) => {
  const { display, geojson, onClick, onLoaded, ...rest } = props;

  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<MapGL>(null);
  const markers = useRef<Marker[]>([]);
  const popups = useRef<Popup[]>([]);
  const handlersRef = useRef({ onClick, onLoaded });
  const geojsonRef = useRef(geojson);
  const answerColorRef = useRef('#daa208');
  const answerShapeRef = useRef<AnswerShape | null>(null);

  const getAnswerColor = (lngLat: LngLat) => {
    if (mapInstance.current?.getSource(ANSWER_SHAPE_SOURCE)) {
      answerColorRef.current = ANSWER_SHAPE_COLOR;
      return ANSWER_SHAPE_COLOR;
    }

    const feature = geojsonRef.current.features.find((feature) =>
      containsPoint(feature, lngLat),
    );
    const color = getCountryColor(feature?.properties?.country);
    answerColorRef.current = color;
    return color;
  };

  useEffect(() => {
    handlersRef.current.onClick = onClick;
    handlersRef.current.onLoaded = onLoaded;
    geojsonRef.current = geojson;
  }, [onClick, onLoaded, geojson]);

  useEffect(() => {
    const source = mapInstance.current?.getSource('data');
    if (source && 'setData' in source) {
      (source as { setData: (data: typeof geojson) => void }).setData(geojson);
    }
  }, [geojson]);

  useEffect(() => {
    if (mapContainer.current && !mapInstance.current) {
      const instance = createMap(mapContainer.current, { display, geojson }, () => geojsonRef.current);

      instance.on('idle', () => handlersRef.current.onLoaded?.());
      instance.on('click', (event) => {
        const features = instance.queryRenderedFeatures(event.point);
        const relevantFeatures = features.filter((feature) => feature.layer.id === 'data-layer');
        const clickedFeature =
          relevantFeatures.find((feature) => 'city' in feature.properties && 'country' in feature.properties) ??
          relevantFeatures.find((feature) => 'city' in feature.properties || 'country' in feature.properties);

        handlersRef.current.onClick?.({
          lngLat: event.lngLat,
          point: event.point,
          city: clickedFeature?.properties.city,
          country: clickedFeature?.properties.country,
        });
      });

      mapInstance.current = instance;
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      remove: (element) => {
        if (element instanceof Marker) {
          markers.current = markers.current.filter((marker) => marker !== element);
        } else if (element instanceof Popup) {
          popups.current = popups.current.filter((popup) => popup !== element);
        }
        element.remove();
      },
      clear: ({ keepView = false } = {}) => {
        markers.current.forEach((marker) => marker.remove());
        popups.current.forEach((popup) => popup.remove());
        markers.current = [];
        popups.current = [];

        const map = mapInstance.current;

        if (map?.getLayer(ANSWER_LINE_LAYER)) {
          map.removeLayer(ANSWER_LINE_LAYER);
        }
        if (map?.getSource(ANSWER_LINE_SOURCE)) {
          map.removeSource(ANSWER_LINE_SOURCE);
        }
        if (map) {
          removeAnswerShape(map);
        }
        answerShapeRef.current = null;

        if (map?.getLayer('highlight-fill')) {
          map.setFilter('highlight-fill', NOTHING_FILTER);
          map.setFilter('highlight-line', NOTHING_FILTER);
        }

        if (!keepView) {
          map?.easeTo({ center: INITIAL_VIEW.center, zoom: INITIAL_VIEW.zoom, duration: 650 });
        }
      },
      showAnswerLocation: (lngLat: LngLat) => {
        const map = mapInstance.current;
        if (!map?.getLayer('highlight-fill')) return;

        const feature = geojsonRef.current.features.find((feature) =>
          containsPoint(feature, lngLat),
        );

        const country = feature?.properties?.country;
        getAnswerColor(lngLat);

        const filter: FilterSpecification =
          typeof country === 'string'
            ? ['==', ['get', 'country'], country]
            : NOTHING_FILTER;

        map.setFilter('highlight-fill', filter);
        map.setFilter('highlight-line', filter);

        map.easeTo({
          center: lngLat,
          zoom: Math.min(map.getZoom() + 0.45, 6),
          duration: 650,
        });
      },
      showAnswerShape: (geometry, focus) => {
        const map = mapInstance.current;
        if (!map?.getLayer('highlight-fill')) return;

        removeAnswerShape(map);

        const shape: Feature<Geometry, GeoJsonProperties> = { type: 'Feature', properties: {}, geometry };
        map.addSource(ANSWER_SHAPE_SOURCE, { type: 'geojson', data: shape });

        map.addLayer({
          id: ANSWER_SHAPE_FILL_LAYER,
          type: 'fill',
          source: ANSWER_SHAPE_SOURCE,
          // Brez filtra bi MapLibre zapolnil tudi črte
          filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false],
          paint: {
            'fill-color': ANSWER_SHAPE_COLOR,
            'fill-opacity': 0.25,
          },
        });

        map.addLayer({
          id: ANSWER_SHAPE_LINE_LAYER,
          type: 'line',
          source: ANSWER_SHAPE_SOURCE,
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': ANSWER_SHAPE_COLOR,
            'line-width': ['match', ['geometry-type'], ['LineString', 'MultiLineString'], 5, 3],
          },
        });

        const zoom = Math.min(map.getZoom() + 0.45, 6);
        answerShapeRef.current = { geometry, zoom };

        map.easeTo({
          center: focus,
          zoom,
          duration: 650,
        });
      },
      addDottedLine: (start, end) => {
        const map = mapInstance.current;
        if (!map) return;
        const answerColor = getAnswerColor(end);
        if (answerShapeRef.current) {
          answerShapeRef.current.guess = start;
        }

        if (map.getLayer(ANSWER_LINE_LAYER)) {
          map.removeLayer(ANSWER_LINE_LAYER);
        }
        if (map.getSource(ANSWER_LINE_SOURCE)) {
          map.removeSource(ANSWER_LINE_SOURCE);
        }

        const route: Feature<LineString, GeoJsonProperties> = {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: [
              [start.lng, start.lat],
              [end.lng, end.lat],
            ],
          },
        };

        map.addSource(ANSWER_LINE_SOURCE, {
          type: 'geojson',
          data: route,
        });

        map.addLayer({
          id: ANSWER_LINE_LAYER,
          type: 'line',
          source: ANSWER_LINE_SOURCE,
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': answerColor,
            'line-width': 2.5,
            'line-opacity': 0.95,
            'line-dasharray': [0.1, 1.5],
          },
        });
      },
      addAnswerMarker: (lngLat) => {
        const map = mapInstance.current;
        if (!map) return null;
        const answerColor = getAnswerColor(lngLat);

        const marker = new Marker({ color: answerColor })
          .setLngLat(lngLat)
          .addTo(map);

        markers.current.push(marker);
        return marker;
      },
      addAnswerPopup: (lngLat, locationName, fact, distance, distanceTier) => {
        const map = mapInstance.current;
        if (!map) return null;
        const answerColor = getAnswerColor(lngLat);

        const card = document.createElement('div');
        card.className = styles.answerPopup;

        const header = document.createElement('div');
        header.className = styles.answerPopupHeader;

        const titleGroup = document.createElement('div');
        titleGroup.className = styles.answerPopupTitleGroup;

        const dot = document.createElement('span');
        dot.className = styles.answerPopupDot;
        dot.style.backgroundColor = answerColor;

        const title = document.createElement('strong');
        title.className = styles.answerPopupTitle;
        title.textContent = locationName;

        titleGroup.append(dot, title);

        const distanceLabel = document.createElement('span');
        distanceLabel.className = `${styles.answerPopupDistance} ${styles[`answerPopupDistance_${distanceTier}`]}`;
        distanceLabel.textContent = distance;

        header.append(titleGroup, distanceLabel);

        const eyebrow = document.createElement('div');
        eyebrow.className = styles.answerPopupEyebrow;
        eyebrow.style.color = answerColor;
        eyebrow.textContent = 'ALI VEŠ?';

        const factText = document.createElement('p');
        factText.className = styles.answerPopupFact;
        factText.textContent = fact;

        card.append(header, eyebrow, factText);

        // Pri točki je okvirček vedno desno, pri črti ali območju pa tam, kjer najmanj zakriva
        const shape = answerShapeRef.current;
        const placement = shape ? answerPopupPlacement(map, card, shape, lngLat) : null;

        const popup = new Popup({
          closeButton: false,
          closeOnClick: false,
          closeOnMove: false,
          anchor: placement?.anchor ?? 'left',
          offset: placement?.offset ?? [14, 0],
          maxWidth: '340px',
          className: styles.answerPopupRoot,
        })
          .setLngLat(lngLat)
          .setDOMContent(card)
          .addTo(map);

        popups.current.push(popup);
        return popup;
      },
      highlightCountries: (countries) => {
        const map = mapInstance.current;
        if (!map?.getLayer('highlight-fill')) return;

        const filter: FilterSpecification = countries
          ? ['in', ['get', 'country'], ['literal', countries]]
          : NOTHING_FILTER;

        map.setFilter('highlight-fill', filter);
        map.setFilter('highlight-line', filter);

        if (!countries) {
          return;
        }

        const bounds = new LngLatBounds();

        for (const feature of geojsonRef.current.features) {
          if (countries.includes(feature.properties?.country)) {
            const featureBounds = countryBounds(feature);
            if (featureBounds) bounds.extend(featureBounds);
          }
        }

        if (!bounds.isEmpty()) {
          map.easeTo({
            center: bounds.getCenter(),
            zoom: Math.min(map.getZoom() + 0.65, 6),
            duration: 600,
          });
        }
      },
      addPopup: (lngLat, content) => {
        if (!mapInstance.current) {
          return null;
        }

        const popup = new Popup({ closeButton: false, closeOnClick: false, closeOnMove: false })
          .setLngLat(lngLat)
          .setText(content)
          .addTo(mapInstance.current);
          
        const popupElement = popup.getElement();
        popupElement.addEventListener('mouseenter', () => {
          popupElement.style.zIndex = '10';
        });
        popupElement.addEventListener('mouseleave', () => {
          popupElement.style.zIndex = '';
        });

        popups.current.push(popup);
        return popup;
      },
      addMarker: (lngLat) => {
        if (!mapInstance.current) {
          return null;
        }

        const marker = new Marker().setLngLat(lngLat).addTo(mapInstance.current);
        markers.current.push(marker);
        return marker;
      },
    }),
    [],
  );

  return <div {...rest} ref={mapContainer} />;
};

export default WorldMap;
