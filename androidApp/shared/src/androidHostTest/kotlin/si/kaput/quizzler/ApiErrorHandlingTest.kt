package si.kaput.quizzler

import si.kaput.quizzler.network.ApiException
import si.kaput.quizzler.network.DEFAULT_ERROR_MESSAGE
import si.kaput.quizzler.network.REQUEST_TIMEOUT_MESSAGE
import si.kaput.quizzler.network.SERVER_UNREACHABLE_MESSAGE
import si.kaput.quizzler.network.extractBackendErrorMessage
import si.kaput.quizzler.network.mapHttpStatusToMessage
import si.kaput.quizzler.network.mapSocketErrorMessage
import si.kaput.quizzler.network.resolveUserError
import si.kaput.quizzler.network.validateLoginInput
import si.kaput.quizzler.network.validateProfileInput
import si.kaput.quizzler.network.validateRegistrationInput
import java.net.ConnectException
import java.net.SocketTimeoutException
import java.net.UnknownHostException
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull

class ApiErrorHandlingTest {

    @Test
    fun extractBackendErrorMessageReadsErrorFieldSafely() {
        assertEquals(
            "Napačna e-pošta ali geslo",
            extractBackendErrorMessage("""{"error":"Napačna e-pošta ali geslo"}"""),
        )
        assertEquals(
            "E-pošta ni veljavna",
            extractBackendErrorMessage("""{"error":"  E-pošta ni veljavna  "}"""),
        )
        assertNull(extractBackendErrorMessage("""{"ok":false}"""))
        assertNull(extractBackendErrorMessage("not json"))
        assertNull(extractBackendErrorMessage(""))
        assertNull(extractBackendErrorMessage(null))
    }

    @Test
    fun resolveUserErrorHidesTechnicalDetails() {
        assertEquals(
            "Napačna e-pošta ali geslo",
            resolveUserError(ApiException("Napačna e-pošta ali geslo", 401)),
        )
        assertEquals(
            REQUEST_TIMEOUT_MESSAGE,
            resolveUserError(SocketTimeoutException("Read timed out")),
        )
        assertEquals(
            SERVER_UNREACHABLE_MESSAGE,
            resolveUserError(ConnectException("Failed to connect to localhost/127.0.0.1:8080")),
        )
        assertEquals(
            SERVER_UNREACHABLE_MESSAGE,
            resolveUserError(UnknownHostException("Unable to resolve host")),
        )
        val technical = resolveUserError(
            IllegalStateException("Client request(POST http://localhost:8080/api/auth/login) invalid: 401 Unauthorized. Text: \"{\"error\":\"secret\"}\""),
        )
        assertEquals(DEFAULT_ERROR_MESSAGE, technical)
        assertFalse(technical.contains("http"))
        assertFalse(technical.contains("POST"))
        assertFalse(technical.contains("401"))
    }

    @Test
    fun mapHttpAndSocketErrorsReturnSlovenianMessages() {
        assertEquals("Prijava je potrebna.", mapHttpStatusToMessage(401))
        assertEquals("Napaka na strežniku. Poskusi znova pozneje.", mapHttpStatusToMessage(500))
        assertEquals("Koda kviza ni veljavna.", mapSocketErrorMessage("Invalid code"))
        assertEquals("Kviz s to kodo ni bil najden.", mapSocketErrorMessage("Quiz not found"))
        assertEquals("To uporabniško ime je v kvizu že zasedeno.", mapSocketErrorMessage("Name already taken"))
        assertEquals("Povezava s kvizom ni uspela.", mapSocketErrorMessage("raw stacktrace error"))
    }

    @Test
    fun validateLoginInputChecksRequiredFields() {
        assertEquals("Vnesi e-pošto in geslo.", validateLoginInput("", ""))
        assertEquals("Vnesi e-pošto.", validateLoginInput("   ", "12345678"))
        assertEquals("Vnesi geslo.", validateLoginInput("user@example.com", ""))
        assertNull(validateLoginInput("user@example.com", "1"))
    }

    @Test
    fun validateRegistrationAndProfileMatchBackendRules() {
        assertEquals("Vnesi e-pošto.", validateRegistrationInput("", "Urban", "12345678"))
        assertEquals("Vnesi uporabniško ime.", validateRegistrationInput("a@b.si", "", "12345678"))
        assertEquals("Vnesi geslo.", validateRegistrationInput("a@b.si", "Urban", ""))
        assertEquals("E-pošta ni veljavna", validateRegistrationInput("neveljavna", "Urban", "12345678"))
        assertEquals(
            "Uporabniško ime mora imeti od 3 do 50 znakov in lahko vsebuje samo črke, številke, pike, vezaje in podčrtaje",
            validateRegistrationInput("a@b.si", "ab", "12345678"),
        )
        assertEquals(
            "Uporabniško ime mora imeti od 3 do 50 znakov in lahko vsebuje samo črke, številke, pike, vezaje in podčrtaje",
            validateRegistrationInput("a@b.si", "ime s presledkom", "12345678"),
        )
        assertEquals(
            "Geslo mora imeti od 8 do 128 znakov",
            validateRegistrationInput("a@b.si", "Urban", "1234"),
        )
        assertEquals(
            "Geslo mora imeti od 8 do 128 znakov",
            validateRegistrationInput("a@b.si", "Urban", "a".repeat(129)),
        )
        // Unicode letters matching backend [\p{L}\p{N}_.-]{3,50}
        assertNull(validateRegistrationInput("a@b.si", "Črt_Špec-Ž.1", "VarnoGeslo123"))
        assertNull(validateProfileInput("a@b.si", "Črt_Špec-Ž.1"))
        assertEquals("E-pošta ni veljavna", validateProfileInput("bad", "Urban"))
    }
}
