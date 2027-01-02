package si.kaput.quizzler

import si.kaput.quizzler.components.MapBounds
import si.kaput.quizzler.components.MapCoordinate
import si.kaput.quizzler.components.buildMapContextFeatureCollectionJson
import si.kaput.quizzler.components.buildSelectedPointGeoJson
import si.kaput.quizzler.components.canSubmitMapAnswer
import si.kaput.quizzler.components.extractGeoJsonBounds
import si.kaput.quizzler.components.formatCoordinatePreview
import si.kaput.quizzler.components.formatMapAnswerJson
import si.kaput.quizzler.components.normalizeLongitude
import si.kaput.quizzler.components.shouldApplyAnswerResult
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class MapAnswerLogicTest {

    @Test
    fun formatMapAnswerJsonProducesExpectedLngLatOrder() {
        val json = formatMapAnswerJson(MapCoordinate(lng = 14.5058, lat = 46.0569))
        assertEquals("""{"lng":14.5058,"lat":46.0569}""", json)
    }

    @Test
    fun formatMapAnswerJsonAcceptsBoundaries() {
        assertEquals(
            """{"lng":-180.0,"lat":-90.0}""",
            formatMapAnswerJson(MapCoordinate(lng = -180.0, lat = -90.0)),
        )
        assertEquals(
            """{"lng":180.0,"lat":90.0}""",
            formatMapAnswerJson(MapCoordinate(lng = 180.0, lat = 90.0)),
        )
    }

    @Test
    fun formatMapAnswerJsonRejectsInvalidCoordinates() {
        assertFailsWith<IllegalArgumentException> {
            formatMapAnswerJson(MapCoordinate(lng = 181.0, lat = 46.0))
        }
        assertFailsWith<IllegalArgumentException> {
            formatMapAnswerJson(MapCoordinate(lng = 14.0, lat = -91.0))
        }
        assertFailsWith<IllegalArgumentException> {
            formatMapAnswerJson(MapCoordinate(lng = Double.NaN, lat = 46.0))
        }
        assertFailsWith<IllegalArgumentException> {
            formatMapAnswerJson(MapCoordinate(lng = 14.0, lat = Double.POSITIVE_INFINITY))
        }
    }

    @Test
    fun normalizeLongitudeWrapsOutsideRange() {
        assertEquals(14.5, normalizeLongitude(14.5), 1e-6)
        assertEquals(180.0, normalizeLongitude(180.0), 1e-6)
        assertEquals(-180.0, normalizeLongitude(-180.0), 1e-6)
        assertEquals(-170.0, normalizeLongitude(190.0), 1e-6)
        assertEquals(170.0, normalizeLongitude(-190.0), 1e-6)
        assertTrue(normalizeLongitude(Double.NaN).isNaN())
    }

    @Test
    fun formatCoordinatePreviewFormatsFourDecimalsWithDirections() {
        assertEquals("46.0569° N, 14.5058° E", formatCoordinatePreview(MapCoordinate(14.5058, 46.0569)))
        assertEquals("33.8688° S, 70.6693° W", formatCoordinatePreview(MapCoordinate(-70.6693, -33.8688)))
    }

    @Test
    fun canSubmitMapAnswerRespectsSelectionLockAndTime() {
        val valid = MapCoordinate(lng = 14.5, lat = 46.0)
        assertTrue(canSubmitMapAnswer(valid, submittedAnswer = null, isSubmitting = false, secondsLeft = 10))
        assertFalse(canSubmitMapAnswer(null, submittedAnswer = null, isSubmitting = false, secondsLeft = 10))
        assertFalse(canSubmitMapAnswer(MapCoordinate(999.0, 0.0), submittedAnswer = null, isSubmitting = false, secondsLeft = 10))
        assertFalse(canSubmitMapAnswer(valid, submittedAnswer = "{}", isSubmitting = false, secondsLeft = 10))
        assertFalse(canSubmitMapAnswer(valid, submittedAnswer = null, isSubmitting = true, secondsLeft = 10))
        assertFalse(canSubmitMapAnswer(valid, submittedAnswer = null, isSubmitting = false, secondsLeft = 0))
    }

    @Test
    fun shouldApplyAnswerResultBlocksLateCallback() {
        assertTrue(shouldApplyAnswerResult(submittedForQuestionIndex = 2, currentQuestionIndex = 2))
        assertFalse(shouldApplyAnswerResult(submittedForQuestionIndex = 1, currentQuestionIndex = 2))
        assertFalse(shouldApplyAnswerResult(submittedForQuestionIndex = 1, currentQuestionIndex = null))
    }

    @Test
    fun extractGeoJsonBoundsHandlesPointPolygonMultiPolygonAndInvalidInput() {
        assertNull(extractGeoJsonBounds(null))
        assertNull(extractGeoJsonBounds(""))
        assertNull(extractGeoJsonBounds("{not-json"))

        val point = """{"type":"Point","coordinates":[14.5,46.0]}"""
        assertEquals(MapBounds(14.5, 46.0, 14.5, 46.0), extractGeoJsonBounds(point))

        val polygon = """{"type":"Polygon","coordinates":[[[13.0,45.0],[16.0,45.0],[16.0,47.0],[13.0,47.0],[13.0,45.0]]]}"""
        assertEquals(MapBounds(13.0, 45.0, 16.0, 47.0), extractGeoJsonBounds(polygon))

        val multiPolygon = """{"type":"MultiPolygon","coordinates":[[[[10.0,40.0],[12.0,42.0],[10.0,42.0],[10.0,40.0]]],[[[14.0,46.0],[15.0,47.0],[14.0,47.0],[14.0,46.0]]]]}"""
        assertEquals(MapBounds(10.0, 40.0, 15.0, 47.0), extractGeoJsonBounds(multiPolygon))
    }

    @Test
    fun buildGeoJsonHelpersReturnValidFeatureCollections() {
        val empty = """{"type":"FeatureCollection","features":[]}"""
        assertEquals(empty, buildMapContextFeatureCollectionJson(null))
        assertEquals(empty, buildMapContextFeatureCollectionJson("invalid"))
        assertEquals(empty, buildSelectedPointGeoJson(null))
        assertEquals(empty, buildSelectedPointGeoJson(MapCoordinate(200.0, 0.0)))

        val point = """{"type":"Point","coordinates":[14.5,46.0]}"""
        assertEquals(
            """{"type":"FeatureCollection","features":[{"type":"Feature","properties":{},"geometry":{"type":"Point","coordinates":[14.5,46.0]}}]}""",
            buildMapContextFeatureCollectionJson(point),
        )
        assertEquals(
            """{"type":"FeatureCollection","features":[{"type":"Feature","properties":{},"geometry":{"type":"Point","coordinates":[14.5058,46.0569]}}]}""",
            buildSelectedPointGeoJson(MapCoordinate(14.5058, 46.0569)),
        )
    }
}
