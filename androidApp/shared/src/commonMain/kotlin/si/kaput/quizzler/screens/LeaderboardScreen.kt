package si.kaput.quizzler.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.flow.StateFlow
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.components.LeaderboardRow
import si.kaput.quizzler.components.QuizCardContainer
import si.kaput.quizzler.components.QuizMapBackdrop
import si.kaput.quizzler.components.findPlayerRank
import si.kaput.quizzler.network.QuizSocket
import si.kaput.quizzler.nunito

@Composable
fun LeaderboardScreen(
    questionNumber: Int,
    totalQuestions: Int,
    currentPlayerName: StateFlow<String>,
) {
    val font = nunito()
    val leaderboard by QuizSocket.leaderboard.collectAsState()
    val currentName by currentPlayerName.collectAsState()
    val correctAnswer by QuizSocket.correctAnswer.collectAsState()
    val myRank = findPlayerRank(leaderboard, currentName)

    Box(modifier = Modifier.fillMaxSize()) {
        QuizMapBackdrop(dimmed = false)

        Box(
            modifier = Modifier
                .fillMaxSize()
                .safeDrawingPadding()
                .padding(horizontal = 20.dp, vertical = 20.dp),
            contentAlignment = Alignment.Center,
        ) {
            QuizCardContainer {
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
                    text = "Najboljši raziskovalci",
                    color = OurColors.Text,
                    fontFamily = font,
                    fontWeight = FontWeight.Black,
                    fontSize = 25.sp,
                )
                Spacer(Modifier.height(2.dp))
                Text(
                    text = "Po vprašanju $questionNumber od $totalQuestions",
                    color = OurColors.TextSecondary,
                    fontFamily = font,
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                )

                correctAnswer?.let { answer ->
                    Spacer(Modifier.height(12.dp))
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(OurColors.AccentContainer)
                            .border(1.dp, OurColors.BorderSubtle, RoundedCornerShape(12.dp))
                            .padding(horizontal = 12.dp, vertical = 9.dp),
                    ) {
                        Column {
                            Text(
                                text = "Pravilen odgovor",
                                fontFamily = font,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = OurColors.TextSecondary,
                            )
                            Text(
                                text = answer,
                                fontFamily = font,
                                fontSize = 15.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = OurColors.Text,
                            )
                        }
                    }
                }

                Spacer(Modifier.height(16.dp))

                if (leaderboard.isEmpty()) {
                    Text(
                        text = "Ni še rezultatov.",
                        color = OurColors.TextSecondary,
                        fontFamily = font,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                        modifier = Modifier.padding(vertical = 16.dp),
                    )
                } else {
                    LazyColumn(
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(max = 380.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        itemsIndexed(leaderboard) { index, player ->
                            LeaderboardRow(
                                rank = index + 1,
                                playerName = player.player,
                                score = player.score,
                                delta = player.delta,
                                isMe = player.player == currentName,
                            )
                        }
                    }
                }

                if (myRank != null) {
                    Spacer(Modifier.height(14.dp))
                    HorizontalDivider(color = OurColors.BorderSubtle)
                    Spacer(Modifier.height(12.dp))
                    Text(
                        text = "Trenutno si na $myRank. mestu",
                        color = OurColors.Text,
                        fontFamily = font,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 15.sp,
                    )
                }
            }
        }
    }
}
