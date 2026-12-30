package si.kaput.quizzler.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.jetbrains.compose.resources.painterResource
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.navigation.Routes
import si.kaput.quizzler.network.Api
import androidx.navigation.NavController
import si.kaput.quizzler.OurImages
import si.kaput.quizzler.nunito

@Composable
fun HomeScreen(
    navController: NavController,
) {
    val onLoginClick = {
        val destination = if (Api.authToken != null || Api.currentUser != null) {
            Routes.PROFILE
        } else {
            Routes.LOGIN
        }
        navController.navigate(destination)
    }
    val font = nunito()
    val loggedInLabel = Api.currentUser?.username ?: Api.currentUser?.email

    Column(
        Modifier.fillMaxSize().background(OurColors.Background).padding(horizontal = 20.dp)
    ) {
        Row(
            Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Image(
                painter = painterResource(OurImages.Logo),
                contentDescription = "Quizzler logo",
                modifier = Modifier.size(160.dp)
            )
            OutlinedButton(
                onClick = onLoginClick,
                shape = RoundedCornerShape(14.dp),
            ) {
                Text(
                    text = loggedInLabel ?: "Prijavi se",
                    fontFamily = font,
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    color = OurColors.Text
                )
            }
        }
        Text(
            "Ustvari kviz.\nIzzovi svoje prijatelje.",
            fontSize = 32.sp,
            lineHeight = 38.sp,
            color=OurColors.Text,
            fontWeight = FontWeight.ExtraBold,
        )
        Spacer(Modifier.height(50.dp))
        Row(
            Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ){
            Text("Kaj boš izbral?", fontFamily = font, fontWeight = FontWeight.Bold, fontSize = 20.sp, color=OurColors.Text)
        }
        Spacer(Modifier.height(12.dp))
        Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Card(
                "Pridružitev z kodo",
                "Pridruži se svojim prijateljem z uporabo prijavne kode.",
                "#",
                OurColors.JoinCard,
                OurColors.JoinCardPressed,
                OurColors.Text,
                onClick = {
                    navController.navigate(Routes.JOIN_QUIZ)
                }
            )
            Card(
                "Ustvari kviz",
                "Izberi predlogo za kviz in povabi svoje prijatelje",
                "+",
                OurColors.CreateQuizCard,
                OurColors.CreateQuizCardPressed,
                OurColors.Text,
                onClick = {
                    navController.navigate(Routes.CREATE_QUIZ)
                }
            )
        }
    }
}

@Composable
private fun Card(
    title: String,
    description: String,
    icon: String,
    color: Color,
    shadow: Color,
    textColor: Color,
    onClick: () -> Unit,
) {
    val font = nunito()
    val shape = RoundedCornerShape(20.dp)

    Box(
        Modifier.fillMaxWidth().clip(shape).background(shadow).clickable(onClick = onClick)
    ) {
        Row(
            Modifier.fillMaxWidth().padding(bottom = 6.dp).background(color, shape).padding(14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Box(
                Modifier.size(44.dp).clip(RoundedCornerShape(14.dp)).background(OurColors.Background),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    icon,
                    color = textColor,
                    fontFamily = font,
                    fontWeight = FontWeight.Bold,
                    fontSize = 24.sp,
                )
            }

            Row(
                Modifier.fillMaxWidth().padding(end = 10.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(Modifier.weight(1f)) {
                    Text(
                        title,
                        color = textColor,
                        fontFamily = font,
                        fontWeight = FontWeight.Bold,
                        fontSize = 18.sp
                    )
                    Text(
                        description,
                        color = textColor.copy(alpha = 0.8f),
                        fontFamily = font,
                        fontWeight = FontWeight.Bold,
                        fontSize = 12.sp
                    )
                }
                Text(
                    "↗",
                    color = textColor,
                    fontFamily = font,
                    fontWeight = FontWeight.Black,
                    fontSize = 26.sp,
                )
            }
        }
    }
}