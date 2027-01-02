package si.kaput.quizzler.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import kotlinx.coroutines.launch
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.components.QuizCardContainer
import si.kaput.quizzler.components.QuizMapBackdrop
import si.kaput.quizzler.navigation.Routes
import si.kaput.quizzler.network.Api
import si.kaput.quizzler.network.resolveUserError
import si.kaput.quizzler.network.validateLoginInput
import si.kaput.quizzler.network.validateRegistrationInput
import si.kaput.quizzler.nunito

@Composable
fun LoginScreen(
    navController: NavController,
) {
    val font = nunito()
    val scope = rememberCoroutineScope()
    var isRegister by remember { mutableStateOf(false) }
    var email by remember { mutableStateOf("") }
    var username by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }

    Box(modifier = Modifier.fillMaxSize()) {
        QuizMapBackdrop(dimmed = true)

        Column(
            modifier = Modifier
                .fillMaxSize()
                .safeDrawingPadding()
                .imePadding()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 24.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            QuizCardContainer {
                Text(
                    text = if (isRegister) "Registracija" else "Prijava",
                    fontFamily = font,
                    fontSize = 28.sp,
                    fontWeight = FontWeight.Black,
                    color = OurColors.Text,
                )

                Spacer(Modifier.height(18.dp))

                OutlinedTextField(
                    value = email,
                    onValueChange = {
                        email = it
                        error = null
                    },
                    label = { Text("E-pošta", fontFamily = font) },
                    textStyle = LocalTextStyle.current.copy(color = OurColors.Text, fontFamily = font),
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = OurColors.Surface,
                        unfocusedContainerColor = OurColors.Surface,
                        unfocusedBorderColor = OurColors.BorderSubtle,
                        focusedBorderColor = OurColors.Primary,
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )

                if (isRegister) {
                    Spacer(Modifier.height(12.dp))
                    OutlinedTextField(
                        value = username,
                        onValueChange = {
                            username = it
                            error = null
                        },
                        label = { Text("Uporabniško ime", fontFamily = font) },
                        singleLine = true,
                        textStyle = LocalTextStyle.current.copy(color = OurColors.Text, fontFamily = font),
                        shape = RoundedCornerShape(12.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = OurColors.Surface,
                            unfocusedContainerColor = OurColors.Surface,
                            unfocusedBorderColor = OurColors.BorderSubtle,
                            focusedBorderColor = OurColors.Primary,
                        ),
                        modifier = Modifier.fillMaxWidth(),
                    )
                }

                Spacer(Modifier.height(12.dp))

                OutlinedTextField(
                    value = password,
                    onValueChange = {
                        password = it
                        error = null
                    },
                    label = { Text("Geslo", fontFamily = font) },
                    singleLine = true,
                    textStyle = LocalTextStyle.current.copy(color = OurColors.Text, fontFamily = font),
                    visualTransformation = PasswordVisualTransformation(),
                    shape = RoundedCornerShape(12.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = OurColors.Surface,
                        unfocusedContainerColor = OurColors.Surface,
                        unfocusedBorderColor = OurColors.BorderSubtle,
                        focusedBorderColor = OurColors.Primary,
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )

                error?.let {
                    Spacer(Modifier.height(10.dp))
                    Text(
                        text = it,
                        color = OurColors.Danger,
                        fontFamily = font,
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp,
                    )
                }

                Spacer(Modifier.height(20.dp))

                Button(
                    onClick = {
                        val validationError = if (isRegister) {
                            validateRegistrationInput(email, username, password)
                        } else {
                            validateLoginInput(email, password)
                        }
                        if (validationError != null) {
                            error = validationError
                            return@Button
                        }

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
                                error = resolveUserError(
                                    e,
                                    fallback = if (isRegister) {
                                        "Registracija ni uspela. Poskusi znova."
                                    } else {
                                        "Prijava ni uspela. Poskusi znova."
                                    },
                                )
                            } finally {
                                loading = false
                            }
                        }
                    },
                    enabled = !loading,
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = OurColors.Primary,
                        contentColor = OurColors.White,
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp),
                ) {
                    Text(
                        text = if (loading) "Pošiljanje…" else if (isRegister) "Ustvari račun" else "Prijavi se",
                        fontFamily = font,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 16.sp,
                    )
                }

                Spacer(Modifier.height(6.dp))

                TextButton(
                    onClick = {
                        isRegister = !isRegister
                        error = null
                    },
                    modifier = Modifier.align(Alignment.CenterHorizontally),
                ) {
                    Text(
                        text = if (isRegister) "Že imaš račun? Prijavi se" else "Nimaš računa? Registriraj se",
                        color = OurColors.Primary,
                        fontFamily = font,
                        fontWeight = FontWeight.Bold,
                    )
                }
            }
        }
    }
}
