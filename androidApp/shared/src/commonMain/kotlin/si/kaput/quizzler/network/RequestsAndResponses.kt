package si.kaput.quizzler.network

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement

@Serializable
data class QuizQuestionDto(
    val kind: String = "text",
    val title: String = "",
    val prompt: String,
    val answer: String,
    val availableTime: Int = 30
)

@Serializable
data class CreateQuizRequest(
    val name: String,
    val questions: List<QuizQuestionDto>
)
@Serializable
data class StartQuizRequest(
    val code: Int
)
@Serializable
data class QuizResponse(
    val code: Int,
)
@Serializable
data class MapContextDto(
    val id: String,
    val name: String,
    val geometry: JsonElement? = null
)

@Serializable
data class SocketQuestionDto(
    val id: String = "",
    val kind: String = "text",
    val title: String = "",
    val prompt: String = "",
    val content: String? = null,
    val availableTime: Int? = null,
    @SerialName("available_time")
    val availableTimeSnake: Int? = null,
    val index: Int = 1,
    val total: Int = 1,
    val mapCountries: List<String>? = null,
    val mapContext: MapContextDto? = null
) {
    val resolvedPrompt: String
        get() = prompt.ifBlank { content.orEmpty() }

    val resolvedAvailableTime: Int
        get() = availableTime ?: availableTimeSnake ?: 30
}