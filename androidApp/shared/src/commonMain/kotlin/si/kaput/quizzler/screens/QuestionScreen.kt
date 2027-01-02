package si.kaput.quizzler.screens

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.common.Question
import si.kaput.quizzler.components.ChoiceQuestionContent
import si.kaput.quizzler.components.LeaveQuizConfirmDialog
import si.kaput.quizzler.components.MapCoordinate
import si.kaput.quizzler.components.MapQuestionContent
import si.kaput.quizzler.components.QuizCardContainer
import si.kaput.quizzler.components.QuizMapBackdrop
import si.kaput.quizzler.components.QuizMapView
import si.kaput.quizzler.components.QuizTopHudBar
import si.kaput.quizzler.components.ShortAnswerQuestionContent
import si.kaput.quizzler.components.shouldApplyAnswerResult
import si.kaput.quizzler.currentTimeMillis
import si.kaput.quizzler.navigation.Routes
import si.kaput.quizzler.network.QuizSocket
import si.kaput.quizzler.network.QuizSocket.playerName
import si.kaput.quizzler.nunito
import kotlin.time.Duration.Companion.milliseconds

data class QuestionState(
    val questionNumber: Int,
    val totalQuestions: Int? = null,
    val question: String,
    val secondsLeft: Int,
    val totalSeconds: Int,
    val rank: Int? = null,
    val playerName: String? = null,
    val score: Int? = null,
    val submittedAnswer: String? = null,
    val isSubmitting: Boolean = false,
    val answeredCount: Int,
    val totalPlayers: Int,
)

@Composable
fun QuestionContent(
    question: Question,
    state: QuestionState,
    onSubmit: (String) -> Unit,
    onLeaveClick: (() -> Unit)? = null,
) {
    val font = nunito()
    var answer by remember(state.questionNumber, state.question) { mutableStateOf("") }
    var selectedAnswer by remember(state.questionNumber, state.question) { mutableStateOf("") }
    var selectedLocation by remember(state.questionNumber, state.question) {
        mutableStateOf<MapCoordinate?>(null)
    }

    if (question.kind == "map") {
        MapQuestionContent(
            questionNumber = state.questionNumber,
            totalQuestions = state.totalQuestions,
            questionText = state.question,
            score = state.score,
            mapContextName = question.mapContextName,
            mapContextGeometryJson = question.mapContextGeometryJson,
            mapCountries = question.mapCountries,
            selectedLocation = selectedLocation,
            onSelectLocation = { selectedLocation = it },
            submittedAnswer = state.submittedAnswer,
            isSubmitting = state.isSubmitting,
            secondsLeft = state.secondsLeft,
            onSubmitJson = { jsonPayload -> onSubmit(jsonPayload) },
            onLeaveClick = onLeaveClick,
        )
        return
    }

    // Str. 3 makete: zemljevid v ozadju, HUD zgoraj, vprašanje + možnosti spodaj
    Box(modifier = Modifier.fillMaxSize()) {
        QuizMapBackdrop(dimmed = false, blurred = false)
        QuizMapView(
            selectedLocation = null,
            isInteractionLocked = true,
            mapContextGeometryJson = question.mapContextGeometryJson,
            questionKey = state.questionNumber,
            onSelectLocation = {},
            showLoadingOverlay = false,
            mapCountries = question.mapCountries,
            initialCenterLat = 51.5,
            initialCenterLng = 10.5,
            initialZoom = 3.8,
            modifier = Modifier.fillMaxSize(),
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .safeDrawingPadding()
                .imePadding(),
        ) {
            QuizTopHudBar(
                secondsLeft = state.secondsLeft,
                score = state.score,
                onLeaveClick = onLeaveClick,
            )

            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 12.dp),
                contentAlignment = Alignment.BottomCenter,
            ) {
                QuizCardContainer(
                    modifier = Modifier.verticalScroll(rememberScrollState()),
                ) {
                    Column(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        Text(
                            text = if (state.totalQuestions != null && state.totalQuestions > 0) {
                                "VPRAŠANJE ${state.questionNumber} OD ${state.totalQuestions}"
                            } else {
                                "VPRAŠANJE ${state.questionNumber}"
                            },
                            color = OurColors.Primary,
                            fontFamily = font,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 12.sp,
                            letterSpacing = 0.6.sp,
                        )
                        Spacer(Modifier.height(6.dp))
                        Text(
                            text = state.question,
                            color = OurColors.Text,
                            fontFamily = font,
                            fontWeight = FontWeight.Black,
                            fontSize = 21.sp,
                            lineHeight = 26.sp,
                            textAlign = TextAlign.Center,
                        )
                    }

                    Spacer(Modifier.height(16.dp))

                    when (question.kind) {
                        "choice" -> {
                            ChoiceQuestionContent(
                                options = question.options,
                                selectedOption = selectedAnswer,
                                onSelectOption = { selectedAnswer = it },
                                submittedAnswer = state.submittedAnswer,
                                secondsLeft = state.secondsLeft,
                                onSubmit = { onSubmit(selectedAnswer) },
                            )
                        }
                        else -> {
                            ShortAnswerQuestionContent(
                                answer = answer,
                                onAnswerChange = { answer = it },
                                submittedAnswer = state.submittedAnswer,
                                secondsLeft = state.secondsLeft,
                                onSubmit = { onSubmit(answer.trim()) },
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun QuestionScreen(code: Int, navController: NavController) {
    val question by QuizSocket.question.collectAsState()
    val endedIndex by QuizSocket.questionEnd.collectAsState()
    val quizStartsAt by QuizSocket.quizStartsAt.collectAsState()
    val isGameOver by QuizSocket.isGameOver.collectAsState()
    val serverTimeOffset by QuizSocket.serverTimeOffset.collectAsState()
    val scope = rememberCoroutineScope()
    var countdownSeconds by remember { mutableIntStateOf(0) }
    var secondsLeft by remember { mutableIntStateOf(0) }
    var submitted by remember { mutableStateOf<String?>(null) }
    var submittedQuestionIndex by remember { mutableStateOf<Int?>(null) }
    var isSubmitting by remember { mutableStateOf(false) }
    var score by remember { mutableStateOf<Int?>(null) }
    var pendingScore by remember { mutableStateOf<Int?>(null) }
    var showLeaderboard by remember { mutableStateOf(false) }
    var showLeaveDialog by remember { mutableStateOf(false) }
    val answeredCount by QuizSocket.answerCount.collectAsState()
    val players by QuizSocket.players.collectAsState()

    LaunchedEffect(quizStartsAt, question) {
        val startsAt = quizStartsAt ?: return@LaunchedEffect
        while (question == null) {
            countdownSeconds = maxOf(
                0,
                kotlin.math.ceil(
                    (startsAt - (currentTimeMillis() + serverTimeOffset)) / 1000.0
                ).toInt()
            )
            if (countdownSeconds == 0) break
            delay(100.milliseconds)
        }
    }

    LaunchedEffect(question) {
        val q = question ?: return@LaunchedEffect
        showLeaderboard = false
        score = pendingScore
        submitted = null
        submittedQuestionIndex = null
        isSubmitting = false
        secondsLeft = q.availableTime
        while (secondsLeft > 0) {
            delay(1000.milliseconds)
            secondsLeft -= 1
        }
        score = pendingScore
        showLeaderboard = true
    }

    LaunchedEffect(endedIndex) {
        if (endedIndex != null && endedIndex == question?.index) {
            secondsLeft = 0
            score = pendingScore
            showLeaderboard = true
        }
    }

    if (showLeaveDialog) {
        LeaveQuizConfirmDialog(
            onDismiss = { showLeaveDialog = false },
            onConfirm = {
                showLeaveDialog = false
                QuizSocket.disconnect()
                navController.navigate(Routes.HOME) {
                    popUpTo(Routes.HOME) { inclusive = true }
                }
            },
        )
    }

    val q = question
    if (q == null) {
        CountdownContent(countdownSeconds)
        return
    }
    if (isGameOver) {
        FinalResultsScreen(
            navController = navController,
            totalQuestions = q.total
        )
        return
    }
    if (showLeaderboard) {
        LeaderboardScreen(q.index, q.total, playerName)
    } else {
        key(q.index) {
            val activeSubmitted = if (submittedQuestionIndex == q.index) submitted else null
            val activeSubmitting = isSubmitting && submittedQuestionIndex == null
            QuestionContent(
                question = q,
                state = QuestionState(
                    questionNumber = q.index,
                    totalQuestions = q.total,
                    question = q.content,
                    secondsLeft = secondsLeft,
                    totalSeconds = q.availableTime,
                    submittedAnswer = activeSubmitted,
                    isSubmitting = activeSubmitting,
                    score = score,
                    answeredCount = answeredCount,
                    totalPlayers = players.size,
                ),
                onLeaveClick = { showLeaveDialog = true },
                onSubmit = { text ->
                    val targetQuestionIndex = q.index
                    if (isSubmitting || submittedQuestionIndex == targetQuestionIndex || secondsLeft <= 0) {
                        return@QuestionContent
                    }
                    isSubmitting = true
                    scope.launch {
                        try {
                            val result = QuizSocket.answer(code.toString(), answer = text)
                            if (!shouldApplyAnswerResult(targetQuestionIndex, question?.index)) {
                                return@launch
                            }
                            result.onSuccess { answerResult ->
                                submitted = text
                                submittedQuestionIndex = targetQuestionIndex
                                pendingScore = answerResult.score
                                if (secondsLeft <= 0) score = answerResult.score
                            }
                        } finally {
                            if (shouldApplyAnswerResult(targetQuestionIndex, question?.index)) {
                                isSubmitting = false
                            }
                        }
                    }
                },
            )
        }
    }
}

@Composable
private fun CountdownContent(seconds: Int) {
    val font = nunito()
    Box(modifier = Modifier.fillMaxSize()) {
        QuizMapBackdrop(dimmed = true)
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 40.dp),
            contentAlignment = Alignment.Center,
        ) {
            QuizCardContainer {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(
                        text = "KVIZ SE ZAČENJA",
                        color = OurColors.Primary,
                        fontFamily = font,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 13.sp,
                        letterSpacing = 0.8.sp,
                    )
                    Spacer(Modifier.height(8.dp))
                    Text(
                        text = seconds.toString(),
                        color = OurColors.Primary,
                        fontFamily = font,
                        fontWeight = FontWeight.Black,
                        fontSize = 72.sp,
                    )
                }
            }
        }
    }
}
