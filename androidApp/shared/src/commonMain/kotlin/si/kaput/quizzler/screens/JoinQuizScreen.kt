package si.kaput.quizzler.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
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
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.OffsetMapping
import androidx.compose.ui.text.input.TransformedText
import androidx.compose.ui.text.input.VisualTransformation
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
import si.kaput.quizzler.network.BASE_URL
import si.kaput.quizzler.network.QuizSocket
import si.kaput.quizzler.network.SERVER_UNREACHABLE_MESSAGE
import si.kaput.quizzler.network.mapSocketErrorMessage
import si.kaput.quizzler.network.resolveUserError
import si.kaput.quizzler.nunito

private val QuizCodeVisualTransformation = VisualTransformation { text ->
    val raw = text.text.take(6)
    val formatted = buildString {
        raw.forEachIndexed { index, ch ->
            if (index == 3) append(' ')
            append(ch)
        }
    }
    val offsetMapping = object : OffsetMapping {
        override fun originalToTransformed(offset: Int): Int {
            val clamped = offset.coerceIn(0, raw.length)
            return if (clamped > 3) clamped + 1 else clamped
        }

        override fun transformedToOriginal(offset: Int): Int {
            val clamped = offset.coerceIn(0, formatted.length)
            return if (clamped > 3) clamped - 1 else clamped
        }
    }
    TransformedText(AnnotatedString(formatted), offsetMapping)
}

@Composable
fun JoinQuizScreen(navController: NavController) {
    val scope = rememberCoroutineScope()
    val font = nunito()
    var code by remember { mutableStateOf("") }
    var name by remember { mutableStateOf(Api.currentUser?.username.orEmpty()) }
    var loading by remember { mutableStateOf(false) }
    var joined by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }

    val quizStartsAt by QuizSocket.quizStartsAt.collectAsState()
    val players by QuizSocket.players.collectAsState()
    val currentPlayerName by QuizSocket.playerName.collectAsState()
    val effectivePlayerName = currentPlayerName.ifBlank { name.trim() }

    LaunchedEffect(quizStartsAt) {
        if (quizStartsAt != null) {
            val codeInt = code.toIntOrNull()
            if (codeInt != null) {
                navController.navigate(QuestionRoute(codeInt))
            }
        }
    }

    Box(modifier = Modifier.fillMaxSize()) {
        QuizMapBackdrop(dimmed = true)

        Column(
            modifier = Modifier
                .fillMaxSize()
                .safeDrawingPadding()
                .imePadding()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 24.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            if (!joined) {
                // Str. 1 makete: kartica za pridružitev
                QuizCardContainer {
                    Text(
                        text = "Pridruži se kvizu",
                        color = OurColors.Text,
                        fontFamily = font,
                        fontWeight = FontWeight.Black,
                        fontSize = 28.sp,
                    )

                    Spacer(Modifier.height(20.dp))

                    Text(
                        text = "Koda kviza",
                        color = OurColors.Text,
                        fontFamily = font,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                    )
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = code,
                        onValueChange = { newInput ->
                            code = newInput.filter { it.isDigit() }.take(6)
                            error = null
                        },
                        placeholder = {
                            Text(
                                text = "482 913",
                                color = OurColors.TextSecondary.copy(alpha = 0.65f),
                                fontFamily = font,
                                fontWeight = FontWeight.Bold,
                            )
                        },
                        singleLine = true,
                        visualTransformation = QuizCodeVisualTransformation,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        textStyle = LocalTextStyle.current.copy(
                            color = OurColors.Text,
                            fontFamily = font,
                            fontWeight = FontWeight.Bold,
                            fontSize = 18.sp,
                        ),
                        shape = RoundedCornerShape(12.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = OurColors.Surface,
                            unfocusedContainerColor = OurColors.Surface,
                            unfocusedBorderColor = OurColors.BorderSubtle,
                            focusedBorderColor = OurColors.Primary,
                        ),
                        modifier = Modifier.fillMaxWidth(),
                    )

                    Spacer(Modifier.height(14.dp))

                    Text(
                        text = "Uporabniško ime",
                        color = OurColors.Text,
                        fontFamily = font,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                    )
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = name,
                        onValueChange = {
                            name = it
                            error = null
                        },
                        placeholder = {
                            Text(
                                text = "Urban",
                                color = OurColors.TextSecondary.copy(alpha = 0.65f),
                                fontFamily = font,
                                fontWeight = FontWeight.Bold,
                            )
                        },
                        singleLine = true,
                        textStyle = LocalTextStyle.current.copy(
                            color = OurColors.Text,
                            fontFamily = font,
                            fontWeight = FontWeight.Bold,
                            fontSize = 17.sp,
                        ),
                        shape = RoundedCornerShape(12.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = OurColors.Surface,
                            unfocusedContainerColor = OurColors.Surface,
                            unfocusedBorderColor = OurColors.BorderSubtle,
                            focusedBorderColor = OurColors.Primary,
                        ),
                        modifier = Modifier.fillMaxWidth(),
                    )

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
                        enabled = !loading && code.isNotBlank() && name.isNotBlank(),
                        onClick = {
                            scope.launch {
                                loading = true
                                error = null
                                try {
                                    QuizSocket.disconnect()
                                    QuizSocket.connect(BASE_URL)
                                    QuizSocket.join(code.trim(), name.trim())
                                        .onSuccess { joined = true }
                                        .onFailure {
                                            error = mapSocketErrorMessage(
                                                it.message,
                                                fallback = "Pridružitev kvizu ni uspela.",
                                            )
                                        }
                                } catch (e: Exception) {
                                    error = resolveUserError(e, fallback = SERVER_UNREACHABLE_MESSAGE)
                                } finally {
                                    loading = false
                                }
                            }
                        },
                    ) {
                        Text(
                            text = if (loading) "Pridruževanje…" else "Pridruži se",
                            fontFamily = font,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 16.sp,
                        )
                    }

                    Spacer(Modifier.height(16.dp))

                    val loggedInUser = Api.currentUser
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        if (loggedInUser != null) {
                            Text(
                                text = "Prijavljen kot ${loggedInUser.username ?: loggedInUser.email.orEmpty()} • ",
                                color = OurColors.TextSecondary,
                                fontFamily = font,
                                fontWeight = FontWeight.Bold,
                                fontSize = 13.sp,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Text(
                                text = "Profil",
                                color = OurColors.Primary,
                                fontFamily = font,
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 13.sp,
                                modifier = Modifier.clickable {
                                    navController.navigate(Routes.PROFILE)
                                },
                            )
                        } else {
                            Text(
                                text = "Imaš račun? ",
                                color = OurColors.TextSecondary,
                                fontFamily = font,
                                fontWeight = FontWeight.Bold,
                                fontSize = 13.sp,
                            )
                            Text(
                                text = "Prijavi se",
                                color = OurColors.Primary,
                                fontFamily = font,
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 13.sp,
                                modifier = Modifier.clickable {
                                    navController.navigate(Routes.LOGIN)
                                },
                            )
                        }
                    }
                }
            } else {
                // Str. 2 makete: čakanje na začetek kviza z mrežo igralcev
                val displayPlayers = players.ifEmpty {
                    listOfNotNull(effectivePlayerName.takeIf { it.isNotBlank() })
                }
                val lobby = computeWaitingLobbyGrid(
                    players = displayPlayers,
                    currentPlayerName = effectivePlayerName,
                )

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
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = "Koda kviza: ${formatQuizCodeDisplay(code)}",
                            color = OurColors.TextSecondary,
                            fontFamily = font,
                            fontWeight = FontWeight.Bold,
                            fontSize = 14.sp,
                            textAlign = TextAlign.Center,
                        )
                    }

                    Spacer(Modifier.height(18.dp))

                    Text(
                        text = "Število igralcev: ${displayPlayers.size}",
                        color = OurColors.Text,
                        fontFamily = font,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 15.sp,
                    )

                    Spacer(Modifier.height(12.dp))

                    // Two-column player grid matching mockup p. 2
                    val itemsCount = lobby.visiblePlayers.size + if (lobby.overflowCount > 0) 1 else 0
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        var index = 0
                        while (index < itemsCount) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                LobbyGridCell(
                                    index = index,
                                    visiblePlayers = lobby.visiblePlayers,
                                    overflowCount = lobby.overflowCount,
                                    currentPlayerName = effectivePlayerName,
                                    modifier = Modifier.weight(1f),
                                )
                                if (index + 1 < itemsCount) {
                                    LobbyGridCell(
                                        index = index + 1,
                                        visiblePlayers = lobby.visiblePlayers,
                                        overflowCount = lobby.overflowCount,
                                        currentPlayerName = effectivePlayerName,
                                        modifier = Modifier.weight(1f),
                                    )
                                } else {
                                    Spacer(modifier = Modifier.weight(1f))
                                }
                            }
                            index += 2
                        }
                    }

                    Spacer(Modifier.height(22.dp))

                    Box(
                        modifier = Modifier.fillMaxWidth(),
                        contentAlignment = Alignment.Center,
                    ) {
                        Button(
                            onClick = {
                                QuizSocket.disconnect()
                                joined = false
                            },
                            shape = RoundedCornerShape(50),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = OurColors.Danger,
                                contentColor = OurColors.White,
                            ),
                            modifier = Modifier.height(48.dp),
                        ) {
                            Text(
                                text = "Zapusti kviz",
                                fontFamily = font,
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 15.sp,
                                modifier = Modifier.padding(horizontal = 12.dp),
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun LobbyGridCell(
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
