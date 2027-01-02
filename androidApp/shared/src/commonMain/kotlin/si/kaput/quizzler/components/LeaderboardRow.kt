package si.kaput.quizzler.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.nunito

@Composable
fun LeaderboardRow(rank: Int, playerName: String, score: Int, delta: Int, isMe: Boolean) {
    val font = nunito()
    val shape = RoundedCornerShape(14.dp)
    val bgColor = when {
        isMe -> OurColors.AccentSubtle.copy(alpha = 0.85f)
        rank == 1 -> OurColors.GoldRowBg
        rank == 2 -> OurColors.SilverRowBg
        rank == 3 -> OurColors.BronzeRowBg
        else -> Color.Transparent
    }
    val borderMod = if (isMe) {
        Modifier.border(1.5.dp, OurColors.Primary, shape)
    } else {
        Modifier
    }
    val rankTextColor = when {
        isMe -> OurColors.Primary
        rank <= 3 -> OurColors.TextSecondary
        else -> OurColors.TextSecondary.copy(alpha = 0.8f)
    }

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(bgColor)
            .then(borderMod)
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            modifier = Modifier.width(26.dp),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = "$rank",
                fontFamily = font,
                fontWeight = FontWeight.Black,
                fontSize = 16.sp,
                color = rankTextColor,
            )
        }

        Spacer(Modifier.width(8.dp))

        Box(
            modifier = Modifier
                .size(34.dp)
                .clip(CircleShape)
                .background(if (isMe) OurColors.Primary.copy(alpha = 0.14f) else OurColors.AccentSubtle),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = playerName.take(1).uppercase().ifEmpty { "?" },
                color = OurColors.Primary,
                fontFamily = font,
                fontWeight = FontWeight.Black,
                fontSize = 14.sp,
            )
        }

        Spacer(Modifier.width(10.dp))

        Row(
            modifier = Modifier.weight(1f),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                text = playerName,
                fontFamily = font,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 15.sp,
                color = OurColors.Text,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f, fill = false),
            )
            if (isMe) {
                Spacer(Modifier.width(6.dp))
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(6.dp))
                        .background(OurColors.Primary.copy(alpha = 0.16f))
                        .padding(horizontal = 5.dp, vertical = 2.dp),
                ) {
                    Text(
                        text = "TI",
                        color = OurColors.Primary,
                        fontFamily = font,
                        fontWeight = FontWeight.Black,
                        fontSize = 9.sp,
                    )
                }
            }
        }

        Spacer(Modifier.width(8.dp))

        Column(horizontalAlignment = Alignment.End) {
            Row(verticalAlignment = Alignment.Bottom) {
                Text(
                    text = "$score",
                    fontFamily = font,
                    fontWeight = FontWeight.Black,
                    fontSize = 15.sp,
                    color = OurColors.Text,
                )
                Spacer(Modifier.width(3.dp))
                Text(
                    text = "točk",
                    fontFamily = font,
                    fontWeight = FontWeight.Bold,
                    fontSize = 12.sp,
                    color = OurColors.TextSecondary,
                )
            }
            if (delta != 0) {
                Text(
                    text = if (delta > 0) "+$delta" else "$delta",
                    fontFamily = font,
                    color = if (delta > 0) OurColors.CreateQuizCard else OurColors.Danger,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                )
            }
        }
    }
}
