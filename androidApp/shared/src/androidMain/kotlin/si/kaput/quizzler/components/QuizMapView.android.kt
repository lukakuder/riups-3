package si.kaput.quizzler.components

import android.graphics.Color as AndroidColor
import android.util.Log
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import org.maplibre.android.MapLibre
import org.maplibre.android.camera.CameraPosition
import org.maplibre.android.camera.CameraUpdateFactory
import org.maplibre.android.geometry.LatLng
import org.maplibre.android.geometry.LatLngBounds
import org.maplibre.android.maps.MapLibreMap
import org.maplibre.android.maps.MapLibreMapOptions
import org.maplibre.android.maps.MapView
import org.maplibre.android.maps.Style
import org.maplibre.android.style.layers.CircleLayer
import org.maplibre.android.style.layers.FillLayer
import org.maplibre.android.style.layers.LineLayer
import org.maplibre.android.style.layers.Property.NONE
import org.maplibre.android.style.layers.PropertyFactory.circleColor
import org.maplibre.android.style.layers.PropertyFactory.circleOpacity
import org.maplibre.android.style.layers.PropertyFactory.circleRadius
import org.maplibre.android.style.layers.PropertyFactory.circleStrokeColor
import org.maplibre.android.style.layers.PropertyFactory.circleStrokeWidth
import org.maplibre.android.style.layers.PropertyFactory.fillColor
import org.maplibre.android.style.layers.PropertyFactory.fillOpacity
import org.maplibre.android.style.layers.PropertyFactory.lineColor
import org.maplibre.android.style.layers.PropertyFactory.lineOpacity
import org.maplibre.android.style.layers.PropertyFactory.lineWidth
import org.maplibre.android.style.layers.PropertyFactory.visibility
import org.maplibre.android.style.layers.SymbolLayer
import org.maplibre.android.style.sources.GeoJsonSource
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.network.BASE_URL
import si.kaput.quizzler.nunito
import java.net.URI

private const val TAG = "QuizMapView"
private const val MAPLIBRE_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty"
private const val COUNTRIES_GEOJSON_URL = "$BASE_URL/api/geojson/countries"

private const val COUNTRIES_SOURCE_ID = "countries-source"
private const val COUNTRIES_FILL_LAYER_ID = "countries-fill-layer"
private const val COUNTRIES_LINE_LAYER_ID = "countries-line-layer"

private const val MAP_CONTEXT_SOURCE_ID = "map-context-source"
private const val MAP_CONTEXT_FILL_LAYER_ID = "map-context-fill-layer"
private const val MAP_CONTEXT_LINE_LAYER_ID = "map-context-line-layer"

private const val SELECTED_PIN_SOURCE_ID = "selected-pin-source"
private const val SELECTED_PIN_HALO_LAYER_ID = "selected-pin-halo-layer"
private const val SELECTED_PIN_DOT_LAYER_ID = "selected-pin-dot-layer"

private val DEFAULT_EUROPE_CAMERA = CameraPosition.Builder()
    .target(LatLng(48.5, 12.0))
    .zoom(3.5)
    .build()

private val HIDDEN_LAYER_EXACT = setOf(
    "boundary_3",
    "landcover_grass",
    "landcover_ice",
    "landcover_wetland",
    "landcover_sand",
    "landuse_pitch",
    "landuse_track",
    "landuse_cemetery",
    "landuse_hospital",
    "landuse_school",
)

private val HIDDEN_LAYER_PREFIX = Regex("^(road|tunnel|bridge|building|aeroway)")
private val HIDDEN_LAYER_CONTAINS = Regex("park|protected|national", RegexOption.IGNORE_CASE)

@Composable
actual fun QuizMapView(
    selectedLocation: MapCoordinate?,
    isInteractionLocked: Boolean,
    mapContextGeometryJson: String?,
    questionKey: Int,
    onSelectLocation: (MapCoordinate) -> Unit,
    modifier: Modifier,
    showLoadingOverlay: Boolean,
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val density = LocalDensity.current
    val font = nunito()

    val latestLocked by rememberUpdatedState(isInteractionLocked)
    val latestOnSelect by rememberUpdatedState(onSelectLocation)
    val latestSelected by rememberUpdatedState(selectedLocation)
    val latestContextGeoJson by rememberUpdatedState(mapContextGeometryJson)

    var initError by remember { mutableStateOf<String?>(null) }
    var isLoading by remember { mutableStateOf(true) }
    var styleLoaded by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var reloadTrigger by remember { mutableIntStateOf(0) }
    var mapInstance by remember { mutableStateOf<MapLibreMap?>(null) }
    var styleInstance by remember { mutableStateOf<Style?>(null) }

    fun applyLoadedStyle(map: MapLibreMap, style: Style) {
        val alreadyConfigured = style.getSource(SELECTED_PIN_SOURCE_ID) != null
        hideClutterAndLabels(style)
        tintWater(style)
        if (!alreadyConfigured) {
            addCountriesOverlaySafely(style)
            addMapContextLayers(style, latestContextGeoJson)
            addSelectedPinLayers(style, latestSelected)
        } else {
            style.getSourceAs<GeoJsonSource>(MAP_CONTEXT_SOURCE_ID)?.let { source ->
                runCatching { source.setGeoJson(buildMapContextFeatureCollectionJson(latestContextGeoJson)) }
            }
            style.getSourceAs<GeoJsonSource>(SELECTED_PIN_SOURCE_ID)?.let { source ->
                runCatching { source.setGeoJson(buildSelectedPointGeoJson(latestSelected)) }
            }
        }
        styleInstance = style
        styleLoaded = true
        isLoading = false
        errorMessage = null
        moveCameraForContext(map, latestContextGeoJson, animate = false)
        Log.i(TAG, "Style ready: layers=${style.layers.size}, configuredNow=${!alreadyConfigured}")
    }

    val mapView = remember {
        runCatching {
            MapLibre.getInstance(context.applicationContext)
            val options = MapLibreMapOptions.createFromAttributes(context)
                .textureMode(true)
            MapView(context, options).apply {
                onCreate(null)
            }
        }.onFailure { err ->
            Log.e(TAG, "Failed to initialize MapLibre MapView", err)
            initError = err.message ?: "Napaka pri inicializaciji zemljevida."
        }.getOrNull()
    }

    if (mapView == null || initError != null) {
        MapErrorOverlay(
            message = initError ?: "Zemljevida ni bilo mogoče zagnati.",
            onRetry = null,
            font = font,
            modifier = modifier,
        )
        return
    }

    DisposableEffect(mapView, lifecycleOwner) {
        var isDestroyed = false
        var isStarted = false
        var isResumed = false

        fun startIfNeeded() {
            if (!isDestroyed && !isStarted) {
                runCatching { mapView.onStart() }
                isStarted = true
            }
        }

        fun resumeIfNeeded() {
            if (!isDestroyed && isStarted && !isResumed) {
                runCatching { mapView.onResume() }
                isResumed = true
            }
        }

        fun pauseIfNeeded() {
            if (!isDestroyed && isResumed) {
                runCatching { mapView.onPause() }
                isResumed = false
            }
        }

        fun stopIfNeeded() {
            if (!isDestroyed && isStarted) {
                runCatching { mapView.onStop() }
                isStarted = false
            }
        }

        val failListener = MapView.OnDidFailLoadingMapListener { error ->
            Log.w(TAG, "Map load warning/error: $error")
            val isFatalStyleError = error.contains("loading style failed", ignoreCase = true)
            if (!styleLoaded && isFatalStyleError) {
                isLoading = false
                errorMessage = "Zemljevida ni bilo mogoče naložiti. Preveri povezavo in poskusi znova."
            }
        }
        val finishStyleListener = MapView.OnDidFinishLoadingStyleListener {
            val map = mapInstance ?: return@OnDidFinishLoadingStyleListener
            val style = map.style ?: return@OnDidFinishLoadingStyleListener
            applyLoadedStyle(map, style)
        }
        val finishMapListener = MapView.OnDidFinishLoadingMapListener {
            val map = mapInstance ?: return@OnDidFinishLoadingMapListener
            val style = map.style ?: return@OnDidFinishLoadingMapListener
            if (!styleLoaded || errorMessage != null) {
                applyLoadedStyle(map, style)
            }
        }
        mapView.addOnDidFailLoadingMapListener(failListener)
        mapView.addOnDidFinishLoadingStyleListener(finishStyleListener)
        mapView.addOnDidFinishLoadingMapListener(finishMapListener)

        val currentState = lifecycleOwner.lifecycle.currentState
        if (currentState.isAtLeast(Lifecycle.State.STARTED)) {
            startIfNeeded()
        }
        if (currentState.isAtLeast(Lifecycle.State.RESUMED)) {
            resumeIfNeeded()
        }

        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_START -> startIfNeeded()
                Lifecycle.Event.ON_RESUME -> {
                    startIfNeeded()
                    resumeIfNeeded()
                }
                Lifecycle.Event.ON_PAUSE -> pauseIfNeeded()
                Lifecycle.Event.ON_STOP -> stopIfNeeded()
                Lifecycle.Event.ON_DESTROY -> {
                    if (!isDestroyed) {
                        pauseIfNeeded()
                        stopIfNeeded()
                        runCatching { mapView.onDestroy() }
                        isDestroyed = true
                    }
                }
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)

        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            mapView.removeOnDidFailLoadingMapListener(failListener)
            mapView.removeOnDidFinishLoadingStyleListener(finishStyleListener)
            mapView.removeOnDidFinishLoadingMapListener(finishMapListener)
            if (!isDestroyed) {
                pauseIfNeeded()
                stopIfNeeded()
                runCatching { mapView.onDestroy() }
                isDestroyed = true
            }
            styleInstance = null
            mapInstance = null
        }
    }

    LaunchedEffect(mapView, reloadTrigger) {
        isLoading = true
        styleLoaded = false
        errorMessage = null

        val bottomOverlayPx = with(density) { 210.dp.roundToPx() }
        val sideMarginPx = with(density) { 12.dp.roundToPx() }

        mapView.getMapAsync { map ->
            mapInstance = map
            map.uiSettings.apply {
                isScrollGesturesEnabled = true
                isZoomGesturesEnabled = true
                isRotateGesturesEnabled = false
                isTiltGesturesEnabled = false
                isCompassEnabled = false
                isAttributionEnabled = true
                isLogoEnabled = true
                setAttributionMargins(sideMarginPx, 0, sideMarginPx, bottomOverlayPx)
                setLogoMargins(sideMarginPx, 0, sideMarginPx, bottomOverlayPx)
            }
            map.setMinZoomPreference(2.0)
            map.setMaxZoomPreference(12.0)
            map.cameraPosition = DEFAULT_EUROPE_CAMERA

            map.addOnMapClickListener { latLng ->
                if (latestLocked) return@addOnMapClickListener false
                val normalized = MapCoordinate(
                    lng = normalizeLongitude(latLng.longitude),
                    lat = latLng.latitude.coerceIn(-90.0, 90.0),
                )
                if (normalized.isValid()) {
                    latestOnSelect(normalized)
                }
                true
            }

            runCatching {
                map.setStyle(Style.Builder().fromUri(MAPLIBRE_STYLE_URL)) { style ->
                    applyLoadedStyle(map, style)
                }
            }.onFailure { err ->
                Log.e(TAG, "Failed to load MapLibre style", err)
                isLoading = false
                errorMessage = "Sloga zemljevida ni bilo mogoče naložiti."
            }
        }
    }

    LaunchedEffect(styleInstance, selectedLocation) {
        val style = styleInstance ?: return@LaunchedEffect
        val source = style.getSourceAs<GeoJsonSource>(SELECTED_PIN_SOURCE_ID) ?: return@LaunchedEffect
        runCatching {
            source.setGeoJson(buildSelectedPointGeoJson(selectedLocation))
        }.onFailure { err ->
            Log.w(TAG, "Failed to update selected pin GeoJSON", err)
        }
    }

    LaunchedEffect(styleInstance, mapInstance, questionKey, mapContextGeometryJson) {
        val style = styleInstance ?: return@LaunchedEffect
        val map = mapInstance ?: return@LaunchedEffect
        val source = style.getSourceAs<GeoJsonSource>(MAP_CONTEXT_SOURCE_ID)
        if (source != null) {
            runCatching {
                source.setGeoJson(buildMapContextFeatureCollectionJson(mapContextGeometryJson))
            }.onFailure { err ->
                Log.w(TAG, "Failed to update mapContext GeoJSON", err)
            }
        }
        moveCameraForContext(map, mapContextGeometryJson, animate = true)
    }

    Box(modifier = modifier.fillMaxSize()) {
        AndroidView(
            factory = { mapView },
            modifier = Modifier.fillMaxSize(),
        )

        if (showLoadingOverlay && isLoading && errorMessage == null) {
            Box(
                modifier = Modifier
                    .align(Alignment.Center)
                    .clip(RoundedCornerShape(16.dp))
                    .background(OurColors.Surface.copy(alpha = 0.92f))
                    .padding(horizontal = 20.dp, vertical = 14.dp),
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    CircularProgressIndicator(color = OurColors.Primary)
                    Spacer(Modifier.height(10.dp))
                    Text(
                        text = "Nalaganje zemljevida…",
                        color = OurColors.Text,
                        fontFamily = font,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                    )
                }
            }
        }

        val errMsg = errorMessage
        if (showLoadingOverlay && errMsg != null) {
            MapErrorOverlay(
                message = errMsg,
                onRetry = { reloadTrigger += 1 },
                font = font,
                modifier = Modifier.align(Alignment.Center),
            )
        }
    }
}

private fun hideClutterAndLabels(style: Style) {
    style.layers.forEach { layer ->
        val id = layer.id
        val shouldHide =
            layer is SymbolLayer ||
                HIDDEN_LAYER_PREFIX.containsMatchIn(id) ||
                HIDDEN_LAYER_CONTAINS.containsMatchIn(id) ||
                id in HIDDEN_LAYER_EXACT
        if (shouldHide) {
            layer.setProperties(visibility(NONE))
        }
    }
}

private fun tintWater(style: Style) {
    val waterLayer = style.getLayer("water") ?: return
    runCatching {
        waterLayer.setProperties(fillColor(AndroidColor.parseColor("#B9DDF0")))
    }
}

private fun addCountriesOverlaySafely(style: Style) {
    runCatching {
        if (style.getSource(COUNTRIES_SOURCE_ID) == null) {
            style.addSource(GeoJsonSource(COUNTRIES_SOURCE_ID, URI(COUNTRIES_GEOJSON_URL)))
        }
        val fill = FillLayer(COUNTRIES_FILL_LAYER_ID, COUNTRIES_SOURCE_ID).withProperties(
            fillColor(AndroidColor.parseColor("#8BC39A")),
            fillOpacity(0.24f),
        )
        val line = LineLayer(COUNTRIES_LINE_LAYER_ID, COUNTRIES_SOURCE_ID).withProperties(
            lineColor(AndroidColor.parseColor("#F5F5F5")),
            lineWidth(1.5f),
            lineOpacity(0.85f),
        )
        if (style.getLayer("water") != null) {
            style.addLayerBelow(fill, "water")
        } else {
            style.addLayer(fill)
        }
        style.addLayer(line)
    }.onFailure { err ->
        Log.w(TAG, "Optional countries overlay skipped: ${err.message}")
    }
}

private fun addMapContextLayers(style: Style, geometryJson: String?) {
    runCatching {
        val source = GeoJsonSource(
            MAP_CONTEXT_SOURCE_ID,
            buildMapContextFeatureCollectionJson(geometryJson),
        )
        style.addSource(source)
        style.addLayer(
            FillLayer(MAP_CONTEXT_FILL_LAYER_ID, MAP_CONTEXT_SOURCE_ID).withProperties(
                fillColor(AndroidColor.parseColor("#0D6EFD")),
                fillOpacity(0.18f),
            ),
        )
        style.addLayer(
            LineLayer(MAP_CONTEXT_LINE_LAYER_ID, MAP_CONTEXT_SOURCE_ID).withProperties(
                lineColor(AndroidColor.parseColor("#0A58CA")),
                lineWidth(2.6f),
                lineOpacity(0.9f),
            ),
        )
    }.onFailure { err ->
        Log.w(TAG, "Failed to add mapContext layers: ${err.message}")
    }
}

private fun addSelectedPinLayers(style: Style, selectedLocation: MapCoordinate?) {
    runCatching {
        val source = GeoJsonSource(
            SELECTED_PIN_SOURCE_ID,
            buildSelectedPointGeoJson(selectedLocation),
        )
        style.addSource(source)
        style.addLayer(
            CircleLayer(SELECTED_PIN_HALO_LAYER_ID, SELECTED_PIN_SOURCE_ID).withProperties(
                circleRadius(14f),
                circleColor(AndroidColor.WHITE),
                circleOpacity(0.85f),
            ),
        )
        style.addLayer(
            CircleLayer(SELECTED_PIN_DOT_LAYER_ID, SELECTED_PIN_SOURCE_ID).withProperties(
                circleRadius(8.5f),
                circleColor(AndroidColor.parseColor("#E0304B")),
                circleStrokeColor(AndroidColor.WHITE),
                circleStrokeWidth(2.5f),
            ),
        )
    }.onFailure { err ->
        Log.w(TAG, "Failed to add selected pin layers: ${err.message}")
    }
}

private fun moveCameraForContext(
    map: MapLibreMap,
    geometryJson: String?,
    animate: Boolean,
) {
    val bounds = extractGeoJsonBounds(geometryJson)
    val update = if (bounds != null) {
        val spanLng = bounds.maxLng - bounds.minLng
        val spanLat = bounds.maxLat - bounds.minLat
        if (spanLng < 0.01 && spanLat < 0.01) {
            CameraUpdateFactory.newCameraPosition(
                CameraPosition.Builder()
                    .target(LatLng(bounds.minLat, bounds.minLng))
                    .zoom(5.5)
                    .build(),
            )
        } else {
            val latLngBounds = LatLngBounds.Builder()
                .include(LatLng(bounds.minLat, bounds.minLng))
                .include(LatLng(bounds.maxLat, bounds.maxLng))
                .build()
            CameraUpdateFactory.newLatLngBounds(latLngBounds, 96, 160, 96, 260)
        }
    } else {
        CameraUpdateFactory.newCameraPosition(DEFAULT_EUROPE_CAMERA)
    }

    runCatching {
        if (animate) {
            map.animateCamera(update, 500)
        } else {
            map.moveCamera(update)
        }
    }
}

@Composable
private fun MapErrorOverlay(
    message: String,
    onRetry: (() -> Unit)?,
    font: androidx.compose.ui.text.font.FontFamily,
    modifier: Modifier = Modifier,
) {
    Box(
        modifier = modifier
            .padding(24.dp)
            .clip(RoundedCornerShape(20.dp))
            .background(OurColors.Surface.copy(alpha = 0.96f))
            .padding(20.dp),
        contentAlignment = Alignment.Center,
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(
                text = message,
                color = OurColors.Text,
                fontFamily = font,
                fontWeight = FontWeight.Bold,
                fontSize = 15.sp,
                textAlign = TextAlign.Center,
            )
            if (onRetry != null) {
                Button(
                    onClick = onRetry,
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = OurColors.Primary,
                        contentColor = OurColors.White,
                    ),
                ) {
                    Text(
                        text = "Poskusi znova",
                        fontFamily = font,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 14.sp,
                    )
                }
            }
        }
    }
}
