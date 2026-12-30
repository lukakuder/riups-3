package si.kaput.quizzler.components

import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import si.kaput.quizzler.OurColors

@Composable
fun ShortAnswerQuestionContent(
    answer: String,
    onAnswerChange: (String) -> Unit,
    submittedAnswer: String?,
    secondsLeft: Int,
    onSubmit: () -> Unit,
) {
    val isReadOnly = submittedAnswer != null || secondsLeft <= 0

    TextInput(
        label = "Tvoj odgovor",
        value = answer,
        onValueChange = onAnswerChange,
        placeholder = "Vpiši svoj odgovor",
        readOnly = isReadOnly,
    )

    Spacer(Modifier.height(16.dp))

    Button(
        onClick = onSubmit,
        enabled = answer.isNotBlank() && submittedAnswer == null && secondsLeft > 0,
        modifier = Modifier.fillMaxWidth().height(58.dp),
        shape = RoundedCornerShape(20.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = OurColors.Primary,
            contentColor = OurColors.White,
            disabledContainerColor = OurColors.TextSecondary,
            disabledContentColor = OurColors.Gray,
        ),
    ) {
        Text(
            text = if (submittedAnswer == null) "Oddaj odgovor" else "Odgovor oddan",
            fontWeight = FontWeight.ExtraBold,
            fontSize = 18.sp,
        )
    }
}
