package si.kaput.quizzler.common

data class Question(
    val title: String = "",
    val content: String,
    val availableTime: Int,
    val index: Int,
    val total: Int,
    val kind: String = "text",
    val options: List<String> = emptyList(),
    val mapCountries: List<String> = emptyList(),
    val mapContextName: String? = null,
    val mapContextGeometryJson: String? = null
)
data class AnswerResult(
    val isCorrect: Boolean,
    val score: Int,
)

data class PlayerScore(
    val player: String,
    val score: Int,
    val delta: Int
)