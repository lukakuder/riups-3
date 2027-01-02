package si.kaput.quizzler.components

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Stop
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.jetbrains.compose.resources.painterResource
import quizzler.shared.generated.resources.Res
import quizzler.shared.generated.resources.meridiani_map_backdrop
import quizzler.shared.generated.resources.meridiani_map_backdrop_blurred
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.nunito

@Composable
fun QuizMapBackdrop(
    dimmed: Boolean,
    blurred: Boolean = dimmed,
    modifier: Modifier = Modifier,
) {
    val isDark = OurColors.Background.luminance() < 0.35f
    val scrimColor = when {
        isDark && dimmed -> Color(0xFF0A1120).copy(alpha = 0.56f)
        isDark -> Color(0xFF0A1120).copy(alpha = 0.34f)
        dimmed -> Color(0xFF162238).copy(alpha = 0.28f)
        else -> Color.Transparent
    }
    val backdropRes = if (blurred) {
        Res.drawable.meridiani_map_backdrop_blurred
    } else {
        Res.drawable.meridiani_map_backdrop
    }

    Box(modifier = modifier.fillMaxSize()) {
        Image(
            painter = painterResource(backdropRes),
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize(),
        )
        if (scrimColor.alpha > 0f) {
            Box(modifier = Modifier.fillMaxSize().background(scrimColor))
        }
    }
}

@Composable
fun QuizCardContainer(
    modifier: Modifier = Modifier,
    content: @Composable ColumnScope.() -> Unit,
) {
    val shape = RoundedCornerShape(24.dp)
    Column(
        modifier = modifier
            .fillMaxWidth()
            .shadow(10.dp, shape)
            .clip(shape)
            .background(OurColors.Surface.copy(alpha = 0.98f))
            .border(1.dp, OurColors.BorderSubtle, shape)
            .padding(horizontal = 22.dp, vertical = 22.dp),
        content = content,
    )
}

@Composable
fun QuizTopHudBar(
    secondsLeft: Int,
    score: Int?,
    onLeaveClick: (() -> Unit)?,
    modifier: Modifier = Modifier,
) {
    val font = nunito()
    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Row(
                modifier = Modifier
                    .shadow(4.dp, RoundedCornerShape(50))
                    .clip(RoundedCornerShape(50))
                    .background(OurColors.Surface.copy(alpha = 0.96f))
                    .border(1.dp, OurColors.BorderSubtle, RoundedCornerShape(50))
                    .padding(horizontal = 16.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    Modifier
                        .size(8.dp)
                        .clip(CircleShape)
                        .background(if (secondsLeft <= 5) OurColors.Danger else OurColors.JoinCard),
                )
                Spacer(Modifier.width(8.dp))
                Text(
                    text = formatHudTime(secondsLeft),
                    color = OurColors.Text,
                    fontFamily = font,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 15.sp,
                )
            }

            if (onLeaveClick != null) {
                IconButton(
                    onClick = onLeaveClick,
                    modifier = Modifier
                        .size(44.dp)
                        .shadow(4.dp, CircleShape),
                    colors = IconButtonDefaults.iconButtonColors(
                        containerColor = OurColors.Danger,
                        contentColor = OurColors.White,
                    ),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Stop,
                        contentDescription = "Zapusti kviz",
                        modifier = Modifier.size(22.dp),
                    )
                }
            }
        }

        Row(
            modifier = Modifier
                .shadow(4.dp, RoundedCornerShape(20.dp))
                .clip(RoundedCornerShape(20.dp))
                .background(OurColors.Surface.copy(alpha = 0.96f))
                .border(1.dp, OurColors.BorderSubtle, RoundedCornerShape(20.dp))
                .padding(horizontal = 16.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Text(
                text = "TOČKE",
                color = OurColors.TextSecondary,
                fontFamily = font,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 12.sp,
            )
            Text(
                text = (score ?: 0).toString(),
                color = OurColors.Primary,
                fontFamily = font,
                fontWeight = FontWeight.Black,
                fontSize = 22.sp,
            )
        }
    }
}

@Composable
fun QuizConfirmCircleButton(
    enabled: Boolean,
    onClick: () -> Unit,
    contentDescription: String,
    modifier: Modifier = Modifier,
) {
    Button(
        onClick = onClick,
        enabled = enabled,
        modifier = modifier.size(56.dp),
        shape = CircleShape,
        contentPadding = PaddingValues(0.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = OurColors.Primary,
            contentColor = OurColors.White,
            disabledContainerColor = OurColors.TextSecondary.copy(alpha = 0.25f),
            disabledContentColor = OurColors.TextSecondary.copy(alpha = 0.65f),
        ),
    ) {
        Icon(
            imageVector = Icons.Rounded.Check,
            contentDescription = contentDescription,
            modifier = Modifier.size(28.dp),
        )
    }
}

@Composable
fun PlayerBadgeChip(
    name: String,
    isMe: Boolean,
    modifier: Modifier = Modifier,
) {
    val font = nunito()
    val shape = RoundedCornerShape(14.dp)
    val bgColor = if (isMe) OurColors.AccentSubtle.copy(alpha = 0.65f) else OurColors.Surface
    val borderColor = if (isMe) OurColors.Primary else OurColors.BorderSubtle
    val borderWidth = if (isMe) 1.5.dp else 1.dp

    Row(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .background(bgColor)
            .border(borderWidth, borderColor, shape)
            .padding(horizontal = 10.dp, vertical = 9.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            modifier = Modifier
                .size(28.dp)
                .clip(CircleShape)
                .background(OurColors.AccentSubtle),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = name.take(1).uppercase().ifEmpty { "?" },
                color = OurColors.Primary,
                fontFamily = font,
                fontWeight = FontWeight.Black,
                fontSize = 13.sp,
            )
        }
        Spacer(Modifier.width(8.dp))
        Text(
            text = name,
            color = OurColors.Text,
            fontFamily = font,
            fontWeight = FontWeight.Bold,
            fontSize = 14.sp,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.weight(1f, fill = false),
        )
        if (isMe) {
            Spacer(Modifier.width(6.dp))
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(6.dp))
                    .background(OurColors.Primary.copy(alpha = 0.14f))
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
}

@Composable
fun LeaveQuizConfirmDialog(
    onDismiss: () -> Unit,
    onConfirm: () -> Unit,
) {
    val font = nunito()
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = OurColors.Surface,
        title = {
            Text(
                text = "Zapusti kviz?",
                color = OurColors.Text,
                fontFamily = font,
                fontWeight = FontWeight.Black,
                fontSize = 20.sp,
            )
        },
        text = {
            Text(
                text = "Če zapustiš kviz, boš prekinil povezavo in se vrnil na domači zaslon.",
                color = OurColors.TextSecondary,
                fontFamily = font,
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp,
            )
        },
        confirmButton = {
            Button(
                onClick = onConfirm,
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = OurColors.Danger,
                    contentColor = OurColors.White,
                ),
            ) {
                Text(
                    text = "Zapusti kviz",
                    fontFamily = font,
                    fontWeight = FontWeight.ExtraBold,
                )
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(
                    text = "Ostani",
                    color = OurColors.TextSecondary,
                    fontFamily = font,
                    fontWeight = FontWeight.Bold,
                )
            }
        },
    )
}

private fun formatHudTime(seconds: Int): String {
    val safe = seconds.coerceAtLeast(0)
    return "${safe / 60}:${(safe % 60).toString().padStart(2, '0')}"
}
