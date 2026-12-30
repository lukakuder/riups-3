package si.kaput.quizzler.network

import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.request.bearerAuth
import io.ktor.client.request.get
import io.ktor.client.request.patch
import io.ktor.client.request.post
import io.ktor.client.request.setBody
import io.ktor.http.ContentType
import io.ktor.http.contentType
import io.ktor.serialization.kotlinx.json.json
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
        install(ContentNegotiation) {
            json( Json { ignoreUnknownKeys = true })
        }
    }

    suspend fun createQuiz(request: CreateQuizRequest): QuizResponse {
        return client.post("$BASE_URL/api/quizzes") {
            contentType(ContentType.Application.Json)
            authToken?.let { bearerAuth(it) }
            setBody(request)
        }.body()
    }

    suspend fun startQuiz(request: StartQuizRequest): QuizResponse {
        return client.post("$BASE_URL/api/quizzes/start") {
            contentType(ContentType.Application.Json)
            authToken?.let { bearerAuth(it) }
            setBody(request)
        }.body()
    }

    suspend fun login(email: String, password: String): AuthResponse {
        val response: AuthResponse = client.post("$BASE_URL/api/auth/login") {
            contentType(ContentType.Application.Json)
            setBody(LoginRequest(email = email.trim(), password = password))
        }.body()
        authToken = response.token
        currentUser = response.user
        return response
    }

    suspend fun register(email: String, username: String, password: String): AuthResponse {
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
        return response
    }

    fun logout() {
        authToken = null
        currentUser = null
    }

    suspend fun getUser(): UserDto? {
        val response: UserResponse = client.get("$BASE_URL/api/auth/me") {
            authToken?.let { bearerAuth(it) }
        }.body()
        currentUser = response.user
        return response.user
    }

    suspend fun editProfile(email: String, username: String): UserDto? {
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
        return response.user
    }
    suspend fun getPreferences(userId: String): String? {
        val response: PreferencesResponse = client.get("$BASE_URL/api/users/$userId/preferences") {
            authToken?.let { bearerAuth(it) }
        }.body()
        return response.theme
    }
    suspend fun updatePreferences(userId: String, theme: String): String? {
        val response: PreferencesResponse = client.patch("$BASE_URL/api/users/$userId/preferences") {
            contentType(ContentType.Application.Json)
            authToken?.let { bearerAuth(it) }
            setBody(UpdatePreferencesRequest(theme = theme))
        }.body()
        return response.theme
    }
}
