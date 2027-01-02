package si.kaput.quizzler.components

import androidx.compose.foundation.Canvas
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.nunito

@Composable
fun QuizMapBackdrop(
    dimmed: Boolean,
    modifier: Modifier = Modifier,
) {
    val isDark = OurColors.Background.luminance() < 0.35f
    val waterColor = if (isDark) Color(0xFF132238) else Color(0xFFCBE3F3)
    val landGreen = if (isDark) Color(0xFF1F3831) else Color(0xFF9CD4A3)
    val landYellow = if (isDark) Color(0xFF3A3422) else Color(0xFFDFC78B)
    val landPink = if (isDark) Color(0xFF3A2535) else Color(0xFFD690AA)
    val landPurple = if (isDark) Color(0xFF2B2845) else Color(0xFFA799D7)
    val landCoral = if (isDark) Color(0xFF3D2923) else Color(0xFFD59B82)
    val borderColor = if (isDark) Color(0xFF31445E) else Color.White.copy(alpha = 0.88f)
    val scrimColor = if (dimmed) {
        if (isDark) Color(0xFF0A101C).copy(alpha = 0.42f) else Color(0xFF1E2B42).copy(alpha = 0.24f)
    } else {
        Color.Transparent
    }

    Box(modifier = modifier.fillMaxSize().background(waterColor)) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height
            val stroke = Stroke(width = 3.2f)

            fun drawRegion(color: Color, points: List<Pair<Float, Float>>) {
                val path = Path().apply {
                    points.forEachIndexed { idx, (px, py) ->
                        val x = px * w
                        val y = py * h
                        if (idx == 0) moveTo(x, y) else lineTo(x, y)
                    }
                    close()
                }
                drawPath(path, color = color)
                drawPath(path, color = borderColor, style = stroke)
            }

            // Stylized pastel map regions inspired by the Meridiani backdrop
            drawRegion(landCoral, listOf(-0.05f to 0.0f, 0.34f to 0.0f, 0.28f to 0.14f, 0.14f to 0.18f, -0.05f to 0.12f))
            drawRegion(landYellow, listOf(0.34f to -0.02f, 0.66f to -0.02f, 0.72f to 0.18f, 0.49f to 0.22f, 0.30f to 0.14f))
            drawRegion(landGreen, listOf(0.66f to -0.02f, 1.05f to -0.02f, 1.05f to 0.24f, 0.74f to 0.21f))
            drawRegion(landYellow, listOf(-0.05f to 0.19f, 0.16f to 0.24f, 0.18f to 0.36f, -0.05f to 0.39f))
            drawRegion(landGreen, listOf(0.18f to 0.28f, 0.46f to 0.26f, 0.50f to 0.49f, 0.20f to 0.50f, 0.12f to 0.39f))
            drawRegion(landYellow, listOf(0.46f to 0.25f, 0.84f to 0.26f, 0.86f to 0.47f, 0.49f to 0.46f))
            drawRegion(landPink, listOf(0.84f to 0.24f, 1.05f to 0.25f, 1.05f to 0.45f, 0.85f to 0.44f))
            drawRegion(landPurple, listOf(0.80f to 0.05f, 1.05f to 0.07f, 1.05f to 0.23f, 0.79f to 0.20f))
            drawRegion(landPink, listOf(-0.05f to 0.44f, 0.16f to 0.42f, 0.22f to 0.56f, -0.05f to 0.62f))
            drawRegion(landPink, listOf(0.36f to 0.46f, 0.70f to 0.45f, 0.76f to 0.55f, 0.52f to 0.58f, 0.36f to 0.53f))
            drawRegion(landPurple, listOf(0.18f to 0.52f, 0.52f to 0.54f, 0.50f to 0.66f, 0.20f to 0.65f))
            drawRegion(landPurple, listOf(0.64f to 0.55f, 1.05f to 0.52f, 1.05f to 0.72f, 0.62f to 0.69f))
            drawRegion(landYellow, listOf(-0.05f to 0.66f, 0.30f to 0.64f, 0.48f to 0.82f, 0.32f to 0.96f, -0.05f to 0.86f))
            drawRegion(landCoral, listOf(0.50f to 0.66f, 0.80f to 0.67f, 0.88f to 0.86f, 0.60f to 0.84f))
            drawRegion(landPink, listOf(0.76f to 0.72f, 1.05f to 0.70f, 1.05f to 0.92f, 0.82f to 0.88f))
            drawRegion(landYellow, listOf(0.08f to 0.90f, 0.52f to 0.89f, 0.66f to 1.04f, -0.04f to 1.04f))
            drawRegion(landGreen, listOf(0.56f to 0.89f, 1.05f to 0.91f, 1.05f to 1.04f, 0.62f to 1.04f))

            // Subtle coastal highlights
            drawCircle(
                color = borderColor.copy(alpha = 0.35f),
                radius = w * 0.08f,
                center = Offset(w * 0.27f, h * 0.80f),
                style = Stroke(width = 2.2f),
            )
        }
        if (dimmed) {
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
