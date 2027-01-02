package si.kaput.quizzler.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.common.PlayerScore
import si.kaput.quizzler.components.LeaderboardRow
import si.kaput.quizzler.components.PlayerAvatar
import si.kaput.quizzler.components.QuizCardContainer
import si.kaput.quizzler.components.QuizMapBackdrop
import si.kaput.quizzler.components.findPlayerRank
import si.kaput.quizzler.navigation.Routes
import si.kaput.quizzler.network.QuizSocket
import si.kaput.quizzler.nunito

@Composable
fun FinalResultsScreen(
    navController: NavController,
    totalQuestions: Int,
) {
    val leaderboard by QuizSocket.leaderboard.collectAsState()
    val currentPlayerName by QuizSocket.playerName.collectAsState()
    val font = nunito()
    val myRank = findPlayerRank(leaderboard, currentPlayerName)

    val top3 = leaderboard.take(3)
    val rest = leaderboard.drop(3)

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
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(
                        text = "KVIZ V ŽIVO • $totalQuestions VPRAŠANJ",
                        color = OurColors.Primary,
                        fontFamily = font,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 12.sp,
                        letterSpacing = 0.8.sp,
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = "Končni rezultati",
                        fontSize = 28.sp,
                        fontWeight = FontWeight.Black,
                        color = OurColors.Text,
                        fontFamily = font,
                    )
                    Spacer(Modifier.height(2.dp))
                    Text(
                        text = if (myRank != null) "$myRank. mesto" else "Konec igre",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = font,
                        color = OurColors.TextSecondary,
                    )
                }

                Spacer(Modifier.height(18.dp))

                if (top3.isNotEmpty()) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(210.dp),
                        verticalAlignment = Alignment.Bottom,
                        horizontalArrangement = Arrangement.SpaceEvenly,
                    ) {
                        PodiumStep(top3.getOrNull(1), 2, 86.dp, OurColors.Silver, font)
                        PodiumStep(top3.getOrNull(0), 1, 110.dp, OurColors.Gold, font)
                        PodiumStep(top3.getOrNull(2), 3, 66.dp, OurColors.Bronze, font)
                    }
                } else {
                    Text(
                        text = "Ni končnih rezultatov.",
                        color = OurColors.TextSecondary,
                        fontFamily = font,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                        modifier = Modifier.align(Alignment.CenterHorizontally).padding(vertical = 16.dp),
                    )
                }

                if (rest.isNotEmpty()) {
                    Spacer(Modifier.height(14.dp))
                    LazyColumn(
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(max = 220.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        itemsIndexed(rest) { index, player ->
                            LeaderboardRow(
                                rank = index + 4,
                                playerName = player.player,
                                score = player.score,
                                delta = 0,
                                isMe = player.player == currentPlayerName,
                            )
                        }
                    }
                }

                Spacer(Modifier.height(20.dp))

                Button(
                    onClick = {
                        QuizSocket.disconnect()
                        navController.navigate(Routes.HOME) {
                            popUpTo(Routes.HOME) { inclusive = true }
                        }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = OurColors.Primary,
                        contentColor = OurColors.White,
                    ),
                ) {
                    Text(
                        text = "Na domačo stran",
                        fontFamily = font,
                        fontSize = 16.sp,
                        fontWeight = FontWeight.ExtraBold,
                    )
                }
            }
        }
    }
}

@Composable
private fun PodiumStep(
    player: PlayerScore?,
    rank: Int,
    height: Dp,
    color: Color,
    font: FontFamily,
) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Bottom,
            modifier = Modifier.height(92.dp),
        ) {
            if (player != null) {
                PlayerAvatar(name = player.player, size = 44.dp, shape = CircleShape, fontSize = 19.sp)
                Spacer(Modifier.height(6.dp))
                Text(
                    text = player.player,
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp,
                    fontFamily = font,
                    color = OurColors.Text,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Text(
                    text = "${player.score} točk",
                    fontWeight = FontWeight.Bold,
                    fontFamily = font,
                    color = OurColors.TextSecondary,
                    fontSize = 11.sp,
                )
            }
        }

        Spacer(Modifier.height(8.dp))

        Box(
            modifier = Modifier
                .width(84.dp)
                .height(height)
                .clip(RoundedCornerShape(topStart = 10.dp, topEnd = 10.dp))
                .background(color),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = "$rank",
                fontFamily = font,
                fontSize = 32.sp,
                fontWeight = FontWeight.Black,
                color = OurColors.White,
            )
        }
    }
}
