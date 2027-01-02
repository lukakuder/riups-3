package si.kaput.quizzler.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import kotlinx.coroutines.launch
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.ThemeMode
import si.kaput.quizzler.currentThemeMode
import si.kaput.quizzler.navigation.Routes
import si.kaput.quizzler.network.Api
import si.kaput.quizzler.network.resolveUserError
import si.kaput.quizzler.network.validateProfileInput
import si.kaput.quizzler.nunito
import si.kaput.quizzler.setThemeMode

@Composable
fun ProfileScreen(
    navController: NavController,
) {
    val font = nunito()
    val scope = rememberCoroutineScope()

    var username by remember { mutableStateOf(Api.currentUser?.username.orEmpty()) }
    var email by remember { mutableStateOf(Api.currentUser?.email.orEmpty()) }
    var saving by remember { mutableStateOf(false) }
    var statusMessage by remember { mutableStateOf<String?>(null) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    val userId = Api.currentUser?.id

    LaunchedEffect(Unit) {
        try {
            val freshUser = Api.getUser()
            if (freshUser != null) {
                username = freshUser.username.orEmpty()
                email = freshUser.email.orEmpty()
            }
            val userId = freshUser?.id ?: Api.currentUser?.id
            if (!userId.isNullOrBlank()) {
                val serverTheme = Api.getPreferences(userId)
                when (serverTheme?.lowercase()) {
                    "system" -> setThemeMode(ThemeMode.System)
                    "light" -> setThemeMode(ThemeMode.Light)
                    "dark" -> setThemeMode(ThemeMode.Dark)
                }
            }
        } catch (_: Exception) {
        }
    }

    val initial = (username.ifBlank { email }.firstOrNull()?.uppercaseChar() ?: '?').toString()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(OurColors.Background)
            .safeDrawingPadding()
            .imePadding()
            .verticalScroll(rememberScrollState())
            .padding(24.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                text = "Moj profil",
                color = OurColors.Text,
                fontFamily = font,
                fontWeight = FontWeight.Black,
                fontSize = 28.sp,
            )

            OutlinedButton(
                onClick = {
                    navController.navigate(Routes.HOME) {
                        launchSingleTop = true
                    }
                },
                shape = RoundedCornerShape(14.dp),
            ) {
                Text(
                    text = "Domov",
                    color = OurColors.Primary,
                    fontFamily = font,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 14.sp,
                )
            }
        }

        Spacer(Modifier.height(20.dp))

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(20.dp))
                .background(OurColors.Surface)
                .border(1.dp, OurColors.BorderSubtle, RoundedCornerShape(20.dp))
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(52.dp)
                    .clip(CircleShape)
                    .background(OurColors.AccentSubtle),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = initial,
                    color = OurColors.Primary,
                    fontFamily = font,
                    fontWeight = FontWeight.Black,
                    fontSize = 20.sp,
                )
            }

            Column {
                Text(
                    text = username.ifBlank { "Uporabnik" },
                    color = OurColors.Text,
                    fontFamily = font,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 18.sp,
                )
                Text(
                    text = email.ifBlank { "Brez e-pošte" },
                    color = OurColors.TextSecondary,
                    fontFamily = font,
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                )
            }
        }

        Spacer(Modifier.height(20.dp))

        Text(
            text = "Uporabniško ime",
            color = OurColors.Text,
            fontFamily = font,
            fontWeight = FontWeight.Bold,
            fontSize = 14.sp,
        )
        Spacer(Modifier.height(6.dp))
        OutlinedTextField(
            value = username,
            onValueChange = {
                username = it
                statusMessage = null
                errorMessage = null
            },
            singleLine = true,
            textStyle = LocalTextStyle.current.copy(color = OurColors.Text, fontFamily = font),
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.fillMaxWidth(),
        )

        Spacer(Modifier.height(14.dp))

        Text(
            text = "E-pošta",
            color = OurColors.Text,
            fontFamily = font,
            fontWeight = FontWeight.Bold,
            fontSize = 14.sp,
        )
        Spacer(Modifier.height(6.dp))
        OutlinedTextField(
            value = email,
            onValueChange = {
                email = it
                statusMessage = null
                errorMessage = null
            },
            singleLine = true,
            textStyle = LocalTextStyle.current.copy(color = OurColors.Text, fontFamily = font),
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.fillMaxWidth(),
        )

        statusMessage?.let {
            Spacer(Modifier.height(10.dp))
            Text(
                text = it,
                color = OurColors.CreateQuizCard,
                fontFamily = font,
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp,
            )
        }

        errorMessage?.let {
            Spacer(Modifier.height(10.dp))
            Text(
                text = it,
                color = OurColors.Danger,
                fontFamily = font,
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp,
            )
        }

        Spacer(Modifier.height(16.dp))

        Button(
            onClick = {
                val validationError = validateProfileInput(email, username)
                if (validationError != null) {
                    statusMessage = null
                    errorMessage = validationError
                    return@Button
                }
                scope.launch {
                    saving = true
                    statusMessage = null
                    errorMessage = null
                    try {
                        Api.editProfile(email = email, username = username)
                        statusMessage = "Podatki so shranjeni."
                    } catch (e: Exception) {
                        errorMessage = resolveUserError(
                            e,
                            fallback = "Shranjevanje profila ni uspelo. Poskusi znova.",
                        )
                    } finally {
                        saving = false
                    }
                }
            },
            enabled = !saving,
            shape = RoundedCornerShape(16.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = OurColors.Primary,
                contentColor = OurColors.White,
            ),
            modifier = Modifier
                .fillMaxWidth()
                .height(50.dp),
        ) {
            Text(
                text = if (saving) "Shranjevanje..." else "Shrani spremembe",
                fontFamily = font,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 16.sp,
            )
        }

        Spacer(Modifier.height(24.dp))

        Text(
            text = "Tema aplikacije",
            color = OurColors.Text,
            fontFamily = font,
            fontWeight = FontWeight.Bold,
            fontSize = 14.sp,
        )
        Spacer(Modifier.height(8.dp))

        val modes = listOf(
            ThemeMode.System to "Sistemska",
            ThemeMode.Light to "Svetla",
            ThemeMode.Dark to "Temna",
        )

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(OurColors.Surface)
                .border(1.dp, OurColors.BorderSubtle, RoundedCornerShape(16.dp))
                .padding(4.dp),
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            modes.forEach { (mode, label) ->
                val selected = currentThemeMode == mode
                val apiTheme = when (mode) {
                    ThemeMode.System -> "system"
                    ThemeMode.Light -> "light"
                    ThemeMode.Dark -> "dark"
                }

                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (selected) OurColors.AccentSubtle else OurColors.Surface)
                        .clickable {
                            setThemeMode(mode)
                            val id = Api.currentUser?.id
                            if (!id.isNullOrBlank()) {
                                scope.launch {
                                    try {
                                        Api.updatePreferences(id, apiTheme)
                                    } catch (e: Exception) {
                                        errorMessage = resolveUserError(
                                            e,
                                            fallback = "Shranjevanje teme ni uspelo. Poskusi znova.",
                                        )
                                    }
                                }
                            }
                        }
                        .padding(vertical = 10.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = label,
                        color = if (selected) OurColors.Primary else OurColors.Text,
                        fontFamily = font,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 14.sp,
                    )
                }
            }
        }

        Spacer(Modifier.height(24.dp))

        OutlinedButton(
            onClick = {
                Api.logout()
                navController.navigate(Routes.LOGIN) {
                    popUpTo(0) { inclusive = true }
                }
            },
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(50.dp),
        ) {
            Text(
                text = "Odjavi se",
                color = OurColors.Danger,
                fontFamily = font,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 16.sp,
            )
        }
    }
}