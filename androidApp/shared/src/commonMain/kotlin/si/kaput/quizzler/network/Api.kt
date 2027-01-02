package si.kaput.quizzler.network

import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.ResponseException
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.request.bearerAuth
import io.ktor.client.request.get
import io.ktor.client.request.patch
import io.ktor.client.request.post
import io.ktor.client.request.setBody
import io.ktor.http.ContentType
import io.ktor.http.contentType
import io.ktor.serialization.kotlinx.json.json
import kotlinx.coroutines.CancellationException
import kotlinx.serialization.json.Json
import kotlinx.serialization.Serializable

// TODO: Load this from .env, uncomment the one below if only using emulated phones, fill in right ip below if usign real as well
const val BASE_URL = "http://localhost:8080"
//const val BASE_URL = "http://192.168.1.186:3000"

@Serializable
data class LoginRequest(
    val email: String,
    val password: String,
)

@Serializable
data class RegisterRequest(
    val email: String,
    val username: String,
    val password: String,
)

@Serializable
data class UserDto(
    val id: String? = null,
    val email: String? = null,
    val username: String? = null,
)

@Serializable
data class AuthResponse(
    val token: String,
    val user: UserDto? = null,
)
@Serializable
data class EditProfileRequest(
    val email: String,
    val username: String,
)

@Serializable
data class UserResponse(
    val user: UserDto? = null,
)
@Serializable
data class PreferencesResponse(
    val theme: String? = null,
)
@Serializable
data class UpdatePreferencesRequest(
    val theme: String,
)
object Api {
    var authToken: String? = null
    var currentUser: UserDto? = null
    private val client = HttpClient {
        expectSuccess = true
        install(HttpTimeout) {
            connectTimeoutMillis = 8_000
            requestTimeoutMillis = 15_000
            socketTimeoutMillis = 15_000
        }
        install(ContentNegotiation) {
            json( Json { ignoreUnknownKeys = true })
        }
    }

    private suspend inline fun <T> executeApiCall(
        fallbackError: String = DEFAULT_ERROR_MESSAGE,
        block: () -> T,
    ): T {
        return try {
            block()
        } catch (e: CancellationException) {
            throw e
        } catch (e: ResponseException) {
            throw ApiException(resolveApiError(e, fallbackError), e.response.status.value)
        } catch (e: Throwable) {
            throw ApiException(resolveUserError(e, fallbackError))
        }
    }

    suspend fun createQuiz(request: CreateQuizRequest): QuizResponse =
        executeApiCall("Kviza ni bilo mogoče ustvariti. Poskusi znova.") {
            client.post("$BASE_URL/api/quizzes") {
                contentType(ContentType.Application.Json)
                authToken?.let { bearerAuth(it) }
                setBody(request)
            }.body()
        }

    suspend fun startQuiz(request: StartQuizRequest): QuizResponse =
        executeApiCall("Kviza ni bilo mogoče zagnati. Poskusi znova.") {
            client.post("$BASE_URL/api/quizzes/start") {
                contentType(ContentType.Application.Json)
                authToken?.let { bearerAuth(it) }
                setBody(request)
            }.body()
        }

    suspend fun login(email: String, password: String): AuthResponse =
        executeApiCall("Prijava ni uspela. Poskusi znova.") {
            val response: AuthResponse = client.post("$BASE_URL/api/auth/login") {
                contentType(ContentType.Application.Json)
                setBody(LoginRequest(email = email.trim(), password = password))
            }.body()
            authToken = response.token
            currentUser = response.user
            response
        }

    suspend fun register(email: String, username: String, password: String): AuthResponse =
        executeApiCall("Registracija ni uspela. Poskusi znova.") {
            val response: AuthResponse = client.post("$BASE_URL/api/auth/register") {
                contentType(ContentType.Application.Json)
                setBody(
                    RegisterRequest(
                        email = email.trim(),
                        username = username.trim(),
                        password = password,
                    )
                )
            }.body()
            authToken = response.token
            currentUser = response.user
            response
        }

    fun logout() {
        authToken = null
        currentUser = null
    }

    suspend fun getUser(): UserDto? =
        executeApiCall("Podatkov uporabnika ni bilo mogoče naložiti.") {
            val response: UserResponse = client.get("$BASE_URL/api/auth/me") {
                authToken?.let { bearerAuth(it) }
            }.body()
            currentUser = response.user
            response.user
        }

    suspend fun editProfile(email: String, username: String): UserDto? =
        executeApiCall("Shranjevanje profila ni uspelo. Poskusi znova.") {
            val response: UserResponse = client.patch("$BASE_URL/api/auth/edit") {
                contentType(ContentType.Application.Json)
                authToken?.let { bearerAuth(it) }
                setBody(
                    EditProfileRequest(
                        email = email.trim(),
                        username = username.trim(),
                    )
                )
            }.body()
            currentUser = response.user
            response.user
        }

    suspend fun getPreferences(userId: String): String? =
        executeApiCall("Nastavitev ni bilo mogoče naložiti.") {
            val response: PreferencesResponse = client.get("$BASE_URL/api/users/$userId/preferences") {
                authToken?.let { bearerAuth(it) }
            }.body()
            response.theme
        }

    suspend fun updatePreferences(userId: String, theme: String): String? =
        executeApiCall("Shranjevanje teme ni uspelo. Poskusi znova.") {
            val response: PreferencesResponse = client.patch("$BASE_URL/api/users/$userId/preferences") {
                contentType(ContentType.Application.Json)
                authToken?.let { bearerAuth(it) }
                setBody(UpdatePreferencesRequest(theme = theme))
            }.body()
            response.theme
        }
}
