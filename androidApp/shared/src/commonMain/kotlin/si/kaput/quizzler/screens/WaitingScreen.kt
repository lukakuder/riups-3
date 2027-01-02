package si.kaput.quizzler.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import kotlinx.coroutines.launch
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.components.PlayerBadgeChip
import si.kaput.quizzler.components.QuizCardContainer
import si.kaput.quizzler.components.QuizMapBackdrop
import si.kaput.quizzler.components.computeWaitingLobbyGrid
import si.kaput.quizzler.components.formatOverflowPlayersLabel
import si.kaput.quizzler.components.formatQuizCodeDisplay
import si.kaput.quizzler.navigation.QuestionRoute
import si.kaput.quizzler.navigation.Routes
import si.kaput.quizzler.network.Api
import si.kaput.quizzler.network.QuizSocket
import si.kaput.quizzler.network.StartQuizRequest
import si.kaput.quizzler.network.resolveUserError
import si.kaput.quizzler.nunito

@Composable
fun WaitingScreen(navController: NavController, quizCode: Int) {
    val font = nunito()
    val players by QuizSocket.players.collectAsState()
    val currentPlayerName by QuizSocket.playerName.collectAsState()
    val scope = rememberCoroutineScope()
    var starting by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val quizStartsAt by QuizSocket.quizStartsAt.collectAsState()

    LaunchedEffect(quizStartsAt != null) {
        if (quizStartsAt != null) {
            navController.navigate(QuestionRoute(quizCode))
        }
    }

    LaunchedEffect(quizCode) {
        QuizSocket.watch(quizCode.toString())
    }

    val lobby = computeWaitingLobbyGrid(players, currentPlayerName)

    Box(modifier = Modifier.fillMaxSize()) {
        QuizMapBackdrop(dimmed = true)

        Column(
            modifier = Modifier
                .fillMaxSize()
                .safeDrawingPadding()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 24.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            QuizCardContainer {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(
                        text = "KVIZ V ŽIVO",
                        color = OurColors.Primary,
                        fontFamily = font,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 12.sp,
                        letterSpacing = 0.8.sp,
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = "Čakanje na začetek",
                        color = OurColors.Text,
                        fontFamily = font,
                        fontWeight = FontWeight.Black,
                        fontSize = 26.sp,
                        textAlign = TextAlign.Center,
                    )
                    Spacer(Modifier.height(10.dp))
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .background(OurColors.AccentContainer)
                            .border(1.dp, OurColors.Primary.copy(alpha = 0.35f), RoundedCornerShape(16.dp))
                            .padding(horizontal = 20.dp, vertical = 10.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            text = formatQuizCodeDisplay(quizCode.toString()),
                            fontFamily = font,
                            fontWeight = FontWeight.Black,
                            fontSize = 32.sp,
                            letterSpacing = 3.sp,
                            color = OurColors.Primary,
                        )
                    }
                }

                Spacer(Modifier.height(18.dp))

                Text(
                    text = "Število igralcev: ${players.size}",
                    color = OurColors.Text,
                    fontFamily = font,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 15.sp,
                )

                Spacer(Modifier.height(12.dp))

                if (players.isEmpty()) {
                    Text(
                        text = "Čakanje, da se pridružijo igralci…",
                        color = OurColors.TextSecondary,
                        fontFamily = font,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                        modifier = Modifier.padding(vertical = 12.dp),
                    )
                } else {
                    val itemsCount = lobby.visiblePlayers.size + if (lobby.overflowCount > 0) 1 else 0
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        var index = 0
                        while (index < itemsCount) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                WaitingGridCell(
                                    index = index,
                                    visiblePlayers = lobby.visiblePlayers,
                                    overflowCount = lobby.overflowCount,
                                    currentPlayerName = currentPlayerName,
                                    modifier = Modifier.weight(1f),
                                )
                                if (index + 1 < itemsCount) {
                                    WaitingGridCell(
                                        index = index + 1,
                                        visiblePlayers = lobby.visiblePlayers,
                                        overflowCount = lobby.overflowCount,
                                        currentPlayerName = currentPlayerName,
                                        modifier = Modifier.weight(1f),
                                    )
                                } else {
                                    Spacer(modifier = Modifier.weight(1f))
                                }
                            }
                            index += 2
                        }
                    }
                }

                error?.let {
                    Spacer(Modifier.height(10.dp))
                    Text(
                        text = it,
                        color = OurColors.Danger,
                        fontFamily = font,
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp,
                    )
                }

                Spacer(Modifier.height(20.dp))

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
                    enabled = players.isNotEmpty() && !starting,
                    onClick = {
                        scope.launch {
                            starting = true
                            error = null
                            try {
                                Api.startQuiz(StartQuizRequest(quizCode))
                            } catch (e: Exception) {
                                error = resolveUserError(
                                    e,
                                    fallback = "Kviza ni bilo mogoče zagnati. Poskusi znova.",
                                )
                            } finally {
                                starting = false
                            }
                        }
                    },
                ) {
                    Icon(
                        imageVector = Icons.Filled.PlayArrow,
                        contentDescription = null,
                        modifier = Modifier.size(20.dp),
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = if (starting) "Začenjanje kviza…" else "Začni kviz",
                        fontFamily = font,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 16.sp,
                    )
                }

                Spacer(Modifier.height(10.dp))

                OutlinedButton(
                    onClick = {
                        QuizSocket.disconnect()
                        navController.navigate(Routes.HOME) {
                            popUpTo(Routes.HOME) { inclusive = true }
                        }
                    },
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp),
                ) {
                    Text(
                        text = "Zapusti kviz",
                        color = OurColors.Danger,
                        fontFamily = font,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 15.sp,
                    )
                }
            }
        }
    }
}

@Composable
private fun WaitingGridCell(
    index: Int,
    visiblePlayers: List<String>,
    overflowCount: Int,
    currentPlayerName: String,
    modifier: Modifier = Modifier,
) {
    if (index < visiblePlayers.size) {
        val player = visiblePlayers[index]
        PlayerBadgeChip(
            name = player,
            isMe = player == currentPlayerName,
            modifier = modifier,
        )
    } else {
        val shape = RoundedCornerShape(14.dp)
        Box(
            modifier = modifier
                .clip(shape)
                .background(OurColors.Surface)
                .border(1.dp, OurColors.BorderSubtle, shape)
                .padding(horizontal = 10.dp, vertical = 13.dp),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = formatOverflowPlayersLabel(overflowCount),
                color = OurColors.Text,
                fontFamily = nunito(),
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}
