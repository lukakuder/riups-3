package si.kaput.quizzler

import si.kaput.quizzler.components.COUNTRY_COLOR_KEY
import si.kaput.quizzler.components.CountryColorKey
import si.kaput.quizzler.components.DEFAULT_COUNTRY_COLOR_HEX
import si.kaput.quizzler.components.getCountryColorHex
import kotlin.test.Test
import kotlin.test.assertEquals

class CountryColorsTest {

    @Test
    fun countryColorMapMatchesFullWebTableCount() {
        assertEquals(199, COUNTRY_COLOR_KEY.size)
    }

    @Test
    fun keyEuropeanAndWorldCountriesMatchCountryColorsTs() {
        assertEquals(CountryColorKey.PINK.hex, getCountryColorHex("Slovenia"))
        assertEquals(CountryColorKey.GREEN.hex, getCountryColorHex("Germany"))
        assertEquals(CountryColorKey.RED.hex, getCountryColorHex("France"))
        assertEquals(CountryColorKey.ORANGE.hex, getCountryColorHex("Italy"))
        assertEquals(CountryColorKey.BLUE.hex, getCountryColorHex("Switzerland"))
        assertEquals(CountryColorKey.PINK.hex, getCountryColorHex("Czechia"))
        assertEquals(CountryColorKey.RED.hex, getCountryColorHex("Austria"))
        assertEquals(CountryColorKey.ORANGE.hex, getCountryColorHex("Poland"))
        assertEquals(CountryColorKey.BLUE.hex, getCountryColorHex("Hungary"))
        assertEquals(CountryColorKey.ORANGE.hex, getCountryColorHex("United Kingdom"))
        assertEquals(CountryColorKey.RED.hex, getCountryColorHex("Norway"))
        assertEquals(CountryColorKey.ORANGE.hex, getCountryColorHex("Sweden"))
        assertEquals(CountryColorKey.PINK.hex, getCountryColorHex("Denmark"))
        assertEquals(CountryColorKey.BLUE.hex, getCountryColorHex("Finland"))
        assertEquals(CountryColorKey.GREEN.hex, getCountryColorHex("Spain"))
        assertEquals(CountryColorKey.BLUE.hex, getCountryColorHex("Portugal"))
        assertEquals(CountryColorKey.PINK.hex, getCountryColorHex("Ukraine"))
        assertEquals(CountryColorKey.RED.hex, getCountryColorHex("Croatia"))
        assertEquals(CountryColorKey.RED.hex, getCountryColorHex("United States of America"))
        assertEquals(CountryColorKey.BLUE.hex, getCountryColorHex("Brazil"))
        assertEquals(CountryColorKey.PINK.hex, getCountryColorHex("Australia"))
    }

    @Test
    fun unknownOrNullCountryFallsBackToDefaultColor() {
        assertEquals(DEFAULT_COUNTRY_COLOR_HEX, getCountryColorHex("Atlantis"))
        assertEquals(DEFAULT_COUNTRY_COLOR_HEX, getCountryColorHex(null))
    }
}
