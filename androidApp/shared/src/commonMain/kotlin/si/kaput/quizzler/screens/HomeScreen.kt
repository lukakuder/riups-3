package si.kaput.quizzler.screens

import androidx.compose.foundation.Image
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import org.jetbrains.compose.resources.painterResource
import si.kaput.quizzler.OurColors
import si.kaput.quizzler.OurImages
import si.kaput.quizzler.components.QuizCardContainer
import si.kaput.quizzler.components.QuizMapBackdrop
import si.kaput.quizzler.navigation.Routes
import si.kaput.quizzler.network.Api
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

    Box(modifier = Modifier.fillMaxSize()) {
        QuizMapBackdrop(dimmed = true)

        Column(
            modifier = Modifier
                .fillMaxSize()
                .safeDrawingPadding()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 16.dp),
            verticalArrangement = Arrangement.Center,
        ) {
            QuizCardContainer {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Image(
                        painter = painterResource(OurImages.Logo),
                        contentDescription = "Quizzler logo",
                        modifier = Modifier.size(96.dp),
                    )
                    OutlinedButton(
                        onClick = onLoginClick,
                        shape = RoundedCornerShape(12.dp),
                    ) {
                        Text(
                            text = loggedInLabel ?: "Prijavi se",
                            fontFamily = font,
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp,
                            color = OurColors.Primary,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }

                Spacer(Modifier.height(10.dp))

                Text(
                    text = "KVIZ V ŽIVO",
                    color = OurColors.Primary,
                    fontFamily = font,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 12.sp,
                    letterSpacing = 0.8.sp,
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    text = "Ustvari kviz.\nIzzovi svoje prijatelje.",
                    fontFamily = font,
                    fontSize = 26.sp,
                    lineHeight = 32.sp,
                    color = OurColors.Text,
                    fontWeight = FontWeight.Black,
                )

                Spacer(Modifier.height(22.dp))

                Text(
                    text = "Kaj boš izbral?",
                    fontFamily = font,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 15.sp,
                    color = OurColors.TextSecondary,
                )
                Spacer(Modifier.height(10.dp))

                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    HomeActionCard(
                        title = "Pridruži se kvizu",
                        description = "Vnesi kodo in se pridruži igralcem v živo.",
                        icon = "#",
                        accentColor = OurColors.Primary,
                        onClick = { navController.navigate(Routes.JOIN_QUIZ) },
                    )
                    HomeActionCard(
                        title = "Ustvari kviz",
                        description = "Izberi predlogo za kviz in povabi prijatelje.",
                        icon = "+",
                        accentColor = OurColors.CreateQuizCard,
                        onClick = { navController.navigate(Routes.CREATE_QUIZ) },
                    )
                }
            }
        }
    }
}

@Composable
private fun HomeActionCard(
    title: String,
    description: String,
    icon: String,
    accentColor: Color,
    onClick: () -> Unit,
) {
    val font = nunito()
    val shape = RoundedCornerShape(16.dp)

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(OurColors.AccentContainer)
            .border(1.5.dp, accentColor.copy(alpha = 0.35f), shape)
            .clickable(onClick = onClick)
            .padding(14.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Box(
            modifier = Modifier
                .size(42.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(accentColor),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = icon,
                color = OurColors.White,
                fontFamily = font,
                fontWeight = FontWeight.Black,
                fontSize = 22.sp,
            )
        }

        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                color = OurColors.Text,
                fontFamily = font,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 17.sp,
            )
            Text(
                text = description,
                color = OurColors.TextSecondary,
                fontFamily = font,
                fontWeight = FontWeight.Bold,
                fontSize = 12.sp,
            )
        }
        Text(
            text = "↗",
            color = accentColor,
            fontFamily = font,
            fontWeight = FontWeight.Black,
            fontSize = 22.sp,
        )
    }
}
