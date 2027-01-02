package si.kaput.quizzler.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.nunito

@Composable
fun ShortAnswerQuestionContent(
    answer: String,
    onAnswerChange: (String) -> Unit,
    submittedAnswer: String?,
    secondsLeft: Int,
    onSubmit: () -> Unit,
) {
    val font = nunito()
    val isReadOnly = submittedAnswer != null || secondsLeft <= 0

    TextInput(
        label = "Tvoj odgovor",
        value = answer,
        onValueChange = onAnswerChange,
        placeholder = "Vpiši svoj odgovor",
        readOnly = isReadOnly,
    )

    Spacer(Modifier.height(16.dp))

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        QuizConfirmCircleButton(
            enabled = answer.isNotBlank() && !isReadOnly,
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
