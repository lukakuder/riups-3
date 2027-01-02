package si.kaput.quizzler.components

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.doubleOrNull
import kotlinx.serialization.json.jsonPrimitive
import kotlin.math.abs
import kotlin.math.roundToLong

private const val EMPTY_FEATURE_COLLECTION = """{"type":"FeatureCollection","features":[]}"""

data class MapCoordinate(
    val lng: Double,
    val lat: Double,
) {
    fun isValid(): Boolean =
        lat.isFinite() && lng.isFinite() && lat in -90.0..90.0 && lng in -180.0..180.0
}

data class MapBounds(
    val minLng: Double,
    val minLat: Double,
    val maxLng: Double,
    val maxLat: Double,
)

fun normalizeLongitude(lng: Double): Double {
    if (!lng.isFinite()) return Double.NaN
    if (lng in -180.0..180.0) return lng
    val wrapped = ((lng + 180.0) % 360.0 + 360.0) % 360.0 - 180.0
    return if (wrapped == -180.0 && lng > 0.0) 180.0 else wrapped
}

fun formatMapAnswerJson(coord: MapCoordinate): String {
    require(coord.isValid()) { "Invalid map coordinates: $coord" }
    return """{"lng":${coord.lng},"lat":${coord.lat}}"""
}

fun formatCoordinatePreview(coord: MapCoordinate): String {
    val latDir = if (coord.lat >= 0.0) "N" else "S"
    val lngDir = if (coord.lng >= 0.0) "E" else "W"
    return "${formatFourDecimals(abs(coord.lat))}° $latDir, ${formatFourDecimals(abs(coord.lng))}° $lngDir"
}

private fun formatFourDecimals(value: Double): String {
    val scaled = (value * 10_000.0).roundToLong()
    val integerPart = scaled / 10_000L
    val fractionalPart = abs(scaled % 10_000L).toString().padStart(4, '0')
    return "$integerPart.$fractionalPart"
}

fun canSubmitMapAnswer(
    selected: MapCoordinate?,
    submittedAnswer: String?,
    isSubmitting: Boolean,
    secondsLeft: Int,
): Boolean =
    selected != null &&
        selected.isValid() &&
        submittedAnswer == null &&
        !isSubmitting &&
        secondsLeft > 0

fun shouldApplyAnswerResult(
    submittedForQuestionIndex: Int,
    currentQuestionIndex: Int?,
): Boolean =
    currentQuestionIndex != null && submittedForQuestionIndex == currentQuestionIndex

fun extractGeoJsonBounds(geometryJson: String?): MapBounds? {
    if (geometryJson.isNullOrBlank()) return null
    val root = runCatching { Json.parseToJsonElement(geometryJson) }.getOrNull() as? JsonObject
        ?: return null

    var minLng = Double.POSITIVE_INFINITY
    var minLat = Double.POSITIVE_INFINITY
    var maxLng = Double.NEGATIVE_INFINITY
    var maxLat = Double.NEGATIVE_INFINITY
    var foundAny = false

    fun collectPosition(array: JsonArray) {
        if (array.size >= 2) {
            val lng = runCatching { array[0].jsonPrimitive.doubleOrNull }.getOrNull()
            val lat = runCatching { array[1].jsonPrimitive.doubleOrNull }.getOrNull()
            if (lng != null && lat != null && lng.isFinite() && lat.isFinite() &&
                lng in -180.0..180.0 && lat in -90.0..90.0
            ) {
                foundAny = true
                if (lng < minLng) minLng = lng
                if (lat < minLat) minLat = lat
                if (lng > maxLng) maxLng = lng
                if (lat > maxLat) maxLat = lat
                return
            }
        }
        for (item in array) {
            if (item is JsonArray) {
                collectPosition(item)
            }
        }
    }

    fun visitGeometry(obj: JsonObject) {
        val coordinates = obj["coordinates"]
        if (coordinates is JsonArray) {
            collectPosition(coordinates)
        }
        val geometries = obj["geometries"]
        if (geometries is JsonArray) {
            for (child in geometries) {
                if (child is JsonObject) {
                    visitGeometry(child)
                }
            }
        }
    }

    visitGeometry(root)
    return if (foundAny) {
        MapBounds(minLng = minLng, minLat = minLat, maxLng = maxLng, maxLat = maxLat)
    } else {
        null
    }
}

fun buildMapContextFeatureCollectionJson(geometryJson: String?): String {
    if (geometryJson.isNullOrBlank()) return EMPTY_FEATURE_COLLECTION
    val parsed = runCatching { Json.parseToJsonElement(geometryJson) }.getOrNull() as? JsonObject
        ?: return EMPTY_FEATURE_COLLECTION
    return """{"type":"FeatureCollection","features":[{"type":"Feature","properties":{},"geometry":$parsed}]}"""
}

fun buildSelectedPointGeoJson(coord: MapCoordinate?): String {
    if (coord == null || !coord.isValid()) return EMPTY_FEATURE_COLLECTION
    return """{"type":"FeatureCollection","features":[{"type":"Feature","properties":{},"geometry":{"type":"Point","coordinates":[${coord.lng},${coord.lat}]}}]}"""
}
