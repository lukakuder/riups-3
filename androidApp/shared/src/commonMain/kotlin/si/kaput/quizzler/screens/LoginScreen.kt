package si.kaput.quizzler.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import kotlinx.coroutines.launch
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.navigation.Routes
import si.kaput.quizzler.network.Api

@Composable
fun LoginScreen(
    navController: NavController
) {
    val scope = rememberCoroutineScope()
    var isRegister by remember { mutableStateOf(false) }
    var email by remember { mutableStateOf("") }
    var username by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(OurColors.Background)
            .safeDrawingPadding()
            .padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(
            text = if (isRegister) "Registracija" else "Prijava",
            fontSize = 28.sp,
            fontWeight = FontWeight.Black,
            color = OurColors.Text,
        )

        Spacer(Modifier.height(20.dp))

        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("E-pošta", color = OurColors.Text) },
            textStyle = LocalTextStyle.current.copy(color=OurColors.Text),
            singleLine = true,
            modifier = Modifier.fillMaxWidth(),
        )

        if (isRegister) {
            Spacer(Modifier.height(12.dp))
            OutlinedTextField(
                value = username,
                onValueChange = { username = it },
                label = { Text("Uporabniško ime", color = OurColors.Text) },
                singleLine = true,
                textStyle = LocalTextStyle.current.copy(color=OurColors.Text),
                modifier = Modifier.fillMaxWidth(),
            )
        }

        Spacer(Modifier.height(12.dp))

        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("Geslo", color = OurColors.Text) },
            singleLine = true,
            textStyle = LocalTextStyle.current.copy(color=OurColors.Text),
            visualTransformation = PasswordVisualTransformation(),
            modifier = Modifier.fillMaxWidth(),
        )

        error?.let {
            Spacer(Modifier.height(10.dp))
            Text(text = it, color = OurColors.Danger, fontSize = 14.sp)
        }

        Spacer(Modifier.height(20.dp))

        Button(
            onClick = {
                scope.launch {
                    loading = true
                    error = null
                    try {
                        if (isRegister) {
                            Api.register(email, username, password)
                        } else {
                            Api.login(email, password)
                        }
                        navController.navigate(Routes.PROFILE)
                    } catch (e: Exception) {
                        error = e.message ?: "Napaka pri prijavi"
                    } finally {
                        loading = false
                    }
                }
            },
            enabled = !loading,
            shape = RoundedCornerShape(16.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = OurColors.Primary,
                contentColor = OurColors.White,
            ),
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp),
        ) {
            Text(
                text = if (loading) "Pošiljanje..." else if (isRegister) "Ustvari račun" else "Prijavi se",
                fontWeight = FontWeight.ExtraBold,
                fontSize = 16.sp,
                color=OurColors.Text
            )
        }

        Spacer(Modifier.height(8.dp))

        TextButton(onClick = {
            isRegister = !isRegister
            error = null
        }) {
            Text(
                text = if (isRegister) "Že imaš račun? Prijavi se" else "Nimaš računa? Registriraj se",
                color = OurColors.Primary,
            )
        }
    }
}