package si.kaput.quizzler.components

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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.nunito

@Composable
fun MapQuestionContent(
    questionNumber: Int,
    totalQuestions: Int?,
    questionText: String,
    score: Int?,
    mapContextName: String?,
    mapContextGeometryJson: String?,
    mapCountries: List<String> = emptyList(),
    selectedLocation: MapCoordinate?,
    onSelectLocation: (MapCoordinate) -> Unit,
    submittedAnswer: String?,
    isSubmitting: Boolean,
    secondsLeft: Int,
    onSubmitJson: (String) -> Unit,
    onLeaveClick: (() -> Unit)? = null,
) {
    val font = nunito()
    val isLocked = submittedAnswer != null || isSubmitting || secondsLeft <= 0
    val canConfirm = canSubmitMapAnswer(
        selected = selectedLocation,
        submittedAnswer = submittedAnswer,
        isSubmitting = isSubmitting,
        secondsLeft = secondsLeft,
    )

    val statusText = when {
        submittedAnswer != null -> "Odgovor oddan"
        isSubmitting -> "Oddajam odgovor…"
        secondsLeft <= 0 -> "Čas je potekel"
        selectedLocation != null -> "Izbrano: ${formatCoordinatePreview(selectedLocation)}"
        else -> "Izberi lokacijo na zemljevidu."
    }

    Box(modifier = Modifier.fillMaxSize()) {
        QuizMapView(
            selectedLocation = selectedLocation,
            isInteractionLocked = isLocked,
            mapContextGeometryJson = mapContextGeometryJson,
            questionKey = questionNumber,
            onSelectLocation = { coord ->
                if (!isLocked) {
                    onSelectLocation(coord)
                }
            },
            mapCountries = mapCountries,
            initialCenterLat = 49.8,
            initialCenterLng = 13.0,
            initialZoom = 4.0,
            modifier = Modifier.fillMaxSize(),
        )

        QuizTopHudBar(
            secondsLeft = secondsLeft,
            score = score,
            onLeaveClick = onLeaveClick,
            modifier = Modifier
                .align(Alignment.TopCenter)
                .safeDrawingPadding(),
        )

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.BottomCenter)
                .safeDrawingPadding()
                .padding(horizontal = 16.dp, vertical = 14.dp)
                .shadow(8.dp, RoundedCornerShape(24.dp))
                .clip(RoundedCornerShape(24.dp))
                .background(OurColors.Surface.copy(alpha = 0.98f))
                .border(1.dp, OurColors.BorderSubtle, RoundedCornerShape(24.dp))
                .padding(horizontal = 20.dp, vertical = 18.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = if (totalQuestions != null && totalQuestions > 0) {
                            "VPRAŠANJE $questionNumber OD $totalQuestions"
                        } else {
                            "VPRAŠANJE $questionNumber"
                        },
                        color = OurColors.Primary,
                        fontFamily = font,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 12.sp,
                        letterSpacing = 0.6.sp,
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = questionText,
                        color = OurColors.Text,
                        fontFamily = font,
                        fontWeight = FontWeight.Black,
                        fontSize = 19.sp,
                        lineHeight = 23.sp,
                        maxLines = 3,
                        overflow = TextOverflow.Ellipsis,
                    )
                    if (!mapContextName.isNullOrBlank()) {
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = "Območje: $mapContextName",
                            color = OurColors.Primary,
                            fontFamily = font,
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = statusText,
                        color = if (submittedAnswer != null) OurColors.Primary else OurColors.TextSecondary,
                        fontFamily = font,
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }

                QuizConfirmCircleButton(
                    enabled = canConfirm,
                    onClick = {
                        val coord = selectedLocation
                        if (canConfirm && coord != null) {
                            onSubmitJson(formatMapAnswerJson(coord))
                        }
                    },
                    contentDescription = "Potrdi lokacijo",
                )
            }
        }
    }
}
