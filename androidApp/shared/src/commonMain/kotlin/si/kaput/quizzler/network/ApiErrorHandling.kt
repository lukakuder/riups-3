package si.kaput.quizzler.network

import io.ktor.client.plugins.ResponseException
import io.ktor.client.statement.bodyAsText
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive

private val EMAIL_PATTERN = Regex("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")
private val USERNAME_PATTERN = Regex("^[\\p{L}\\p{N}_.-]{3,50}$")
private const val MAX_EMAIL_LENGTH = 255
private const val MIN_PASSWORD_LENGTH = 8
private const val MAX_PASSWORD_LENGTH = 128

const val DEFAULT_ERROR_MESSAGE = "Prišlo je do nepričakovane napake. Poskusi znova."
const val SERVER_UNREACHABLE_MESSAGE = "Strežnik trenutno ni dosegljiv. Preveri povezavo in poskusi znova."
const val REQUEST_TIMEOUT_MESSAGE = "Povezava s strežnikom je potekla. Poskusi znova."

class ApiException(
    override val message: String,
    val statusCode: Int? = null,
) : Exception(message)

fun extractBackendErrorMessage(responseBody: String?): String? {
    if (responseBody.isNullOrBlank()) return null
    val root = runCatching { Json.parseToJsonElement(responseBody) }.getOrNull() as? JsonObject
        ?: return null
    val errorElement = root["error"] as? JsonPrimitive
    val errorText = errorElement?.takeIf { it.isString }?.content?.trim()
    if (!errorText.isNullOrBlank()) return errorText

    val messageElement = root["message"] as? JsonPrimitive
    return messageElement?.takeIf { it.isString }?.content?.trim()?.takeIf { it.isNotBlank() }
}

fun mapHttpStatusToMessage(
    statusCode: Int,
    fallback: String = DEFAULT_ERROR_MESSAGE,
): String = when (statusCode) {
    401 -> "Prijava je potrebna."
    403 -> "Za to dejanje nimaš dovoljenja."
    404 -> "Zahtevani vir ni bil najden."
    408 -> REQUEST_TIMEOUT_MESSAGE
    in 500..599 -> "Napaka na strežniku. Poskusi znova pozneje."
    else -> fallback
}

suspend fun resolveApiError(
    throwable: Throwable,
    fallback: String = DEFAULT_ERROR_MESSAGE,
): String {
    if (throwable is ApiException) {
        return throwable.message
    }
    if (throwable is ResponseException) {
        val body = runCatching { throwable.response.bodyAsText() }.getOrNull()
        return extractBackendErrorMessage(body)
            ?: mapHttpStatusToMessage(throwable.response.status.value, fallback)
    }
    return resolveUserError(throwable, fallback)
}

fun resolveUserError(
    throwable: Throwable,
    fallback: String = DEFAULT_ERROR_MESSAGE,
): String {
    if (throwable is ApiException) {
        return throwable.message
    }

    var current: Throwable? = throwable
    var depth = 0
    while (current != null && depth < 5) {
        val className = current::class.simpleName.orEmpty().lowercase()
        val msg = current.message.orEmpty().lowercase()

        if (
            className.contains("timeout") ||
            msg.contains("timed out") ||
            msg.contains("timeout")
        ) {
            return REQUEST_TIMEOUT_MESSAGE
        }

        if (
            className.contains("connectexception") ||
            className.contains("unknownhostexception") ||
            className.contains("noroutetohostexception") ||
            className.contains("unresolvedaddress") ||
            className.contains("socketexception") ||
            className.contains("ioexception") ||
            className.contains("engineioexception") ||
            className.contains("socketioexception") ||
            msg.contains("failed to connect") ||
            msg.contains("connection refused") ||
            msg.contains("unable to resolve host") ||
            msg.contains("network is unreachable") ||
            msg.contains("connection failed") ||
            msg.contains("econnrefused")
        ) {
            return SERVER_UNREACHABLE_MESSAGE
        }

        current = current.cause
        depth += 1
    }

    return fallback
}

fun mapSocketErrorMessage(
    rawError: String?,
    fallback: String = "Povezava s kvizom ni uspela.",
): String = when (rawError?.trim()) {
    "Invalid code" -> "Koda kviza ni veljavna."
    "Quiz not found" -> "Kviz s to kodo ni bil najden."
    "Name already taken" -> "To uporabniško ime je v kvizu že zasedeno."
    "Server error" -> "Prišlo je do napake na strežniku. Poskusi znova."
    "Not connected", "Connection failed" -> SERVER_UNREACHABLE_MESSAGE
    "Wrong active question" -> "Trenutno ni aktivnega vprašanja."
    "No such player" -> "Igralec ni več povezan s kvizom."
    "You have already tried answering this question" -> "Na to vprašanje si že odgovoril."
    "Invalid coordinates" -> "Izbrane koordinate niso veljavne."
    else -> fallback
}

fun validateLoginInput(email: String, password: String): String? {
    val trimmedEmail = email.trim()
    if (trimmedEmail.isEmpty() && password.isEmpty()) {
        return "Vnesi e-pošto in geslo."
    }
    if (trimmedEmail.isEmpty()) {
        return "Vnesi e-pošto."
    }
    if (password.isEmpty()) {
        return "Vnesi geslo."
    }
    return null
}

fun validateRegistrationInput(email: String, username: String, password: String): String? {
    val trimmedEmail = email.trim()
    val trimmedUsername = username.trim()
    if (trimmedEmail.isEmpty()) {
        return "Vnesi e-pošto."
    }
    if (trimmedUsername.isEmpty()) {
        return "Vnesi uporabniško ime."
    }
    if (password.isEmpty()) {
        return "Vnesi geslo."
    }
    if (trimmedEmail.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.matches(trimmedEmail)) {
        return "E-pošta ni veljavna"
    }
    if (!USERNAME_PATTERN.matches(trimmedUsername)) {
        return "Uporabniško ime mora imeti od 3 do 50 znakov in lahko vsebuje samo črke, številke, pike, vezaje in podčrtaje"
    }
    if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
        return "Geslo mora imeti od $MIN_PASSWORD_LENGTH do $MAX_PASSWORD_LENGTH znakov"
    }
    return null
}

fun validateProfileInput(email: String, username: String): String? {
    val trimmedUsername = username.trim()
    val trimmedEmail = email.trim()
    if (trimmedUsername.isEmpty()) {
        return "Vnesi uporabniško ime."
    }
    if (trimmedEmail.isEmpty()) {
        return "Vnesi e-pošto."
    }
    if (trimmedEmail.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.matches(trimmedEmail)) {
        return "E-pošta ni veljavna"
    }
    if (!USERNAME_PATTERN.matches(trimmedUsername)) {
        return "Uporabniško ime mora imeti od 3 do 50 znakov in lahko vsebuje samo črke, številke, pike, vezaje in podčrtaje"
    }
    return null
}
