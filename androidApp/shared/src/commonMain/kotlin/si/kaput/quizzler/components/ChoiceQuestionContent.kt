package si.kaput.quizzler.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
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

    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        options.forEach { option ->
            val isSelected = selectedOption == option

            Button(
                onClick = { if (!isLocked) onSelectOption(option) },
                enabled = !isLocked,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(54.dp),
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = if (isSelected) OurColors.Primary else OurColors.White,
                    contentColor = if (isSelected) OurColors.White else OurColors.Black,
                    disabledContainerColor = if (isSelected) OurColors.Primary.copy(alpha = 0.7f) else OurColors.TextSecondary,
                    disabledContentColor = if (isSelected) OurColors.White else OurColors.Gray,
                ),
            ) {
                Text(
                    text = option,
                    fontFamily = font,
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp,
                )
            }
        }
    }

    Spacer(Modifier.height(16.dp))

    Button(
        onClick = onSubmit,
        enabled = selectedOption.isNotBlank() && !isLocked,
        modifier = Modifier
            .fillMaxWidth()
            .height(58.dp),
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