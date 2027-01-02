package si.kaput.quizzler.screens

import si.kaput.quizzler.network.QuizQuestionDto
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.RadioButton
import androidx.compose.material3.RadioButtonDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import kotlinx.coroutines.launch
import org.jetbrains.compose.resources.painterResource
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.OurImages
import si.kaput.quizzler.common.QuizSubject
import si.kaput.quizzler.components.NameInput
import si.kaput.quizzler.components.TextInput
import si.kaput.quizzler.navigation.WaitingRoute
import si.kaput.quizzler.network.Api
import si.kaput.quizzler.network.BASE_URL
import si.kaput.quizzler.network.CreateQuizRequest
import si.kaput.quizzler.network.QuizSocket
import si.kaput.quizzler.network.SERVER_UNREACHABLE_MESSAGE
import si.kaput.quizzler.network.mapSocketErrorMessage
import si.kaput.quizzler.network.resolveUserError

private const val MAX_QUESTIONS = 50

@Composable
fun CreateQuizScreen(navController: NavController) {
    val scope = rememberCoroutineScope()
    var name by remember { mutableStateOf("") }
    var isPhysics by remember { mutableStateOf(false) }
    var grade by remember { mutableIntStateOf(QuizSubject.MATH.difficulties.first()) }
    var difficulty by remember { mutableIntStateOf(1) }
    var includeLowerGrades by remember { mutableStateOf(false) }
    var questionCount by remember { mutableStateOf("10") }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var playerName by remember { mutableStateOf("") }

    val grades = if (isPhysics) QuizSubject.PHYSICS.difficulties else QuizSubject.MATH.difficulties
    val count = questionCount.toIntOrNull()
    val canStart = !loading && name.isNotBlank() && playerName.isNotBlank() && count != null && count >= 1 && count <= MAX_QUESTIONS

    fun createQuiz() {
        val selectedCount = count ?: return

        scope.launch {
            loading = true
            error = null

            val quiz = try {
                val generatedQuestions = List(selectedCount) { index ->
                    QuizQuestionDto(
                        title = "Vprašanje ${index + 1}",
                        prompt = "Katero je glavno mesto Slovenije?",
                        answer = "Ljubljana",
                        availableTime = 30
                    )
                }

                Api.createQuiz(
                    CreateQuizRequest(
                        name = name.trim(),
                        questions = generatedQuestions
                    )
                )
            } catch (e: Exception) {
                error = resolveUserError(e, fallback = "Kviza ni bilo mogoče ustvariti. Poskusi znova.")
                loading = false
                return@launch
            }

            try {
                QuizSocket.disconnect()
                QuizSocket.connect(BASE_URL)
            } catch (e: Exception) {
                error = resolveUserError(e, fallback = SERVER_UNREACHABLE_MESSAGE)
                loading = false
                return@launch
            }

            val joinResult = QuizSocket.join(quiz.code.toString(), playerName.trim())
            if (joinResult.isFailure) {
                error = mapSocketErrorMessage(
                    joinResult.exceptionOrNull()?.message,
                    fallback = "Pridružitev kvizu ni uspela.",
                )
                loading = false
                return@launch
            }

            navController.navigate(WaitingRoute(quiz.code))
            loading = false
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(OurColors.Background)
            .safeDrawingPadding()
            .imePadding()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Image(
            painter = painterResource(OurImages.Logo),
            contentDescription = "Quizzler logo",
            modifier = Modifier.size(160.dp)
        )

        TextInput(
            label = "Naslov kviza",
            value = name,
            onValueChange = { name = it },
            placeholder = "Matematični kviz",
        )

        Spacer(Modifier.height(12.dp))

        NameInput(name = playerName, onNameChange = { playerName = it })

        Spacer(Modifier.height(12.dp))

        Column(Modifier.fillMaxWidth()) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    "Matematika",
                    fontWeight = if (!isPhysics) FontWeight.ExtraBold else FontWeight.Normal,
                    fontSize = 18.sp,
                    color = OurColors.Text

                )
                Switch(
                    checked = isPhysics,
                    onCheckedChange = {
                        isPhysics = it
                        grade = (if (it) QuizSubject.PHYSICS.difficulties else QuizSubject.MATH.difficulties).first()
                    },
                    modifier = Modifier.padding(horizontal = 12.dp),
                    colors = SwitchDefaults.colors(
                        checkedThumbColor = OurColors.Primary,
                        checkedTrackColor = OurColors.TextSecondary,
                        uncheckedThumbColor = OurColors.Primary,
                        uncheckedTrackColor = OurColors.TextSecondary,
                        uncheckedBorderColor = OurColors.TextSecondary,
                    ),
                )
                Text(
                    "Fizika",
                    fontWeight = if (isPhysics) FontWeight.ExtraBold else FontWeight.Normal,
                    fontSize = 18.sp,
                    color = OurColors.Text
                )
            }
        }

        Spacer(Modifier.height(14.dp))

        Column(Modifier.fillMaxWidth()) {
            Text(
                text = "Razred",
                fontWeight = FontWeight.Bold,
                fontSize = 15.sp,
                modifier = Modifier.padding(bottom = 4.dp),
                color = OurColors.Text
            )
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                grades.forEach { g ->
                    Row(
                        modifier = Modifier.selectable(
                            selected = grade == g,
                            onClick = { grade = g },
                            role = Role.RadioButton,
                        ),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        RadioButton(
                            selected = grade == g,
                            onClick = null,
                            colors = RadioButtonDefaults.colors(selectedColor = OurColors.Primary),
                        )
                        Spacer(Modifier.width(6.dp))
                        Text(
                            "$g",
                            fontWeight = FontWeight.Bold,
                            fontSize = 18.sp,
                            color = (if (g == grade) OurColors.Primary else OurColors.Text)
                        )
                    }
                }
            }
        }

        Spacer(Modifier.height(14.dp))

        Column(Modifier.fillMaxWidth()) {
            Text(
                text = "Težavnost",
                fontWeight = FontWeight.Bold,
                fontSize = 15.sp,
                modifier = Modifier.padding(bottom = 4.dp),
                color=OurColors.Text
            )
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                (1..3).forEach { d ->
                    Row(
                        modifier = Modifier.selectable(
                            selected = difficulty == d,
                            onClick = { difficulty = d },
                            role = Role.RadioButton,
                        ),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        RadioButton(
                            selected = difficulty == d,
                            onClick = null,
                            colors = RadioButtonDefaults.colors(selectedColor = OurColors.Primary),
                        )
                        Spacer(Modifier.width(6.dp))
                        Text(
                            "$d",
                            fontWeight = FontWeight.Bold,
                            fontSize = 18.sp,
                            color = (if (d == difficulty) OurColors.Primary else OurColors.Text)
                        )
                    }
                }
            }
        }

        Spacer(Modifier.height(14.dp))

        Column(Modifier.fillMaxWidth()) {
            Row(verticalAlignment = Alignment.CenterVertically,) {
                Text(
                    text = "Vključi nižje razrede",
                    fontWeight = FontWeight.Bold,
                    fontSize = 15.sp,
                    color=OurColors.Text
                )
                Switch(
                    checked = includeLowerGrades,
                    onCheckedChange = { includeLowerGrades = it },
                    modifier = Modifier.padding(horizontal = 12.dp),
                    colors = SwitchDefaults.colors(
                        checkedThumbColor = OurColors.Primary,
                        checkedTrackColor = OurColors.TextSecondary,
                        uncheckedThumbColor = OurColors.Primary,
                        uncheckedTrackColor = OurColors.TextSecondary,
                        uncheckedBorderColor = OurColors.TextSecondary,
                    ),
                )
            }
        }

        Spacer(Modifier.height(14.dp))

        TextInput(
            label = "Število vprašanj (1–$MAX_QUESTIONS)",
            value = questionCount,
            onValueChange = { questionCount = it.filter(Char::isDigit).take(2) },
            placeholder = "10",
        )

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 15.dp)
                .height(56.dp)
                .clip(RoundedCornerShape(20.dp))
                .background(if (canStart) OurColors.Primary else OurColors.TextSecondary)
        ) {
            Button(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = OurColors.Primary,
                    contentColor = OurColors.White,
                    disabledContainerColor = OurColors.TextSecondary.copy(alpha = 0.35f),
                    disabledContentColor = OurColors.White.copy(alpha = 0.85f),
                ),
                enabled = canStart,
                onClick = { createQuiz() },
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.Center
                ) {
                    Icon(
                        imageVector = Icons.Filled.PlayArrow,
                        contentDescription = null,
                        modifier = Modifier.size(20.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = if (loading) "Ustvarjanje…" else "Ustvari kviz",
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 16.sp,
                    )
                }
            }
        }

        Spacer(Modifier.height(12.dp))
        error?.let { Text("Napaka: $it", color = OurColors.Danger) }
    }
}