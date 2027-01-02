package si.kaput.quizzler.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.nunito

@Composable
fun ChoiceQuestionContent(
    options: List<String>,
    selectedOption: String,
    onSelectOption: (String) -> Unit,
    submittedAnswer: String?,
    secondsLeft: Int,
    onSubmit: () -> Unit,
) {
    val font = nunito()
    val isLocked = submittedAnswer != null || secondsLeft <= 0

    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        options.forEach { option ->
            val isSelected = selectedOption == option
            val shape = RoundedCornerShape(14.dp)
            val bgColor = when {
                isSelected -> OurColors.AccentSubtle.copy(alpha = 0.72f)
                isLocked -> OurColors.Surface.copy(alpha = 0.6f)
                else -> OurColors.Surface
            }
            val borderColor = if (isSelected) OurColors.Primary else OurColors.BorderSubtle
            val borderWidth = if (isSelected) 2.dp else 1.dp

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(shape)
                    .background(bgColor)
                    .border(borderWidth, borderColor, shape)
                    .semantics { selected = isSelected }
                    .clickable(enabled = !isLocked, role = Role.RadioButton) {
                        onSelectOption(option)
                    }
                    .padding(horizontal = 16.dp, vertical = 15.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = option,
                    color = if (isSelected) OurColors.Text else if (isLocked) OurColors.TextSecondary else OurColors.Text,
                    fontFamily = font,
                    fontWeight = if (isSelected) FontWeight.ExtraBold else FontWeight.Bold,
                    fontSize = 16.sp,
                    textAlign = TextAlign.Center,
                )
            }
        }
    }

    Spacer(Modifier.height(16.dp))

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        QuizConfirmCircleButton(
            enabled = selectedOption.isNotBlank() && !isLocked,
            onClick = onSubmit,
            contentDescription = "Potrdi odgovor",
        )
        val status = when {
            submittedAnswer != null -> "Odgovor oddan"
            secondsLeft <= 0 -> "Čas je potekel"
            else -> null
        }
        if (status != null) {
            Text(
                text = status,
                color = if (submittedAnswer != null) OurColors.Primary else OurColors.TextSecondary,
                fontFamily = font,
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp,
            )
        }
    }
}
