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
fun MapQuestionContent(
    latInput: String,
    onLatChange: (String) -> Unit,
    lngInput: String,
    onLngChange: (String) -> Unit,
    submittedAnswer: String?,
    secondsLeft: Int,
    onSubmitJson: (String) -> Unit,
) {
    val font = nunito()
    val isLocked = submittedAnswer != null || secondsLeft <= 0

    val latValue = latInput.trim().replace(',', '.').toDoubleOrNull()
    val lngValue = lngInput.trim().replace(',', '.').toDoubleOrNull()
    val isValidCoords = latValue != null &&
            lngValue != null &&
            latValue in -90.0..90.0 &&
            lngValue in -180.0..180.0

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TextInput(
            label = "Zemljepisna širina (lat)",
            value = latInput,
            onValueChange = { if (!isLocked) onLatChange(it) },
            placeholder = "npr. 46.0569",
            readOnly = isLocked,
        )

        TextInput(
            label = "Zemljepisna dolžina (lng)",
            value = lngInput,
            onValueChange = { if (!isLocked) onLngChange(it) },
            placeholder = "npr. 14.5058",
            readOnly = isLocked,
        )
    }

    Spacer(Modifier.height(16.dp))

    Button(
        onClick = {
            if (latValue != null && lngValue != null) {
                val payload = """{"lng":$lngValue,"lat":$latValue}"""
                onSubmitJson(payload)
            }
        },
        enabled = isValidCoords && !isLocked,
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
            text = if (submittedAnswer == null) "Oddaj koordinate" else "Odgovor oddan",
            fontFamily = font,
            fontWeight = FontWeight.ExtraBold,
            fontSize = 18.sp,
        )
    }
}