package si.kaput.quizzler

import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf
import org.jetbrains.compose.resources.DrawableResource
import quizzler.shared.generated.resources.Res
import quizzler.shared.generated.resources.logo_quizzler
import quizzler.shared.generated.resources.logo_quizzler_dark
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import org.jetbrains.compose.resources.Font
import quizzler.shared.generated.resources.nunito_black
import quizzler.shared.generated.resources.nunito_bold
import quizzler.shared.generated.resources.nunito_extrabold

@Immutable
data class Palette(
    val Background: Color = Color(0xFFFAFAFA),
    val Surface: Color = Color.White,          // novo: ozadja kartic in vrstic
    val Text: Color = Color.Black,             // novo: besedilo
    val LightBlue: Color = Color(0xFFEFF6FF),
    val Blue: Color = Color(0xFF0D6EFD),
    val DarkBlue: Color = Color(0xFF0A58CA),
    val TransparentBlue: Color = Color(0xFFE8F1FF),
    val Yellow: Color = Color(0xFFFDB827),
    val DarkYellow: Color = Color(0xFFD99A0B),
    val TransparentYellow: Color = Color(0xFFFFF1CC),
    val Green: Color = Color(0xFF06B472),
    val DarkGreen: Color = Color(0xFF048A58),
    val Red: Color = Color(0xFFE0304B),
    val LightGray: Color = Color(0xFFE2E8F0),
    val Bronze: Color = Color(0xFFCD7F32),
    val Silver: Color = Color(0xFFB0BEC5),
    val Gold: Color = Color(0xFFD4AF37),
    val Navy: Color = Color(0xFF1E293B),
    val Gray: Color = Color.Gray,
    val White: Color = Color.White,
    val Black: Color = Color.Black,
)



val LightPalette = Palette()

val DarkPalette = Palette(
    Background = Color(0xFF0F1524),
    Surface = Color(0xFF161D30),
    Text = Color(0xFFE8ECF7),
    LightBlue = Color(0xFF17233F),
    Blue = Color(0xFF6B8CFF),
    DarkBlue = Color(0xFF8AA4FF),
    TransparentBlue = Color(0xFF1C2B52),
    TransparentYellow = Color(0xFF3D3216),
    LightGray = Color(0xFF2A3550),
)

val LocalPalette = staticCompositionLocalOf { DarkPalette }

object OurImages {
    val Logo: DrawableResource
        @Composable @ReadOnlyComposable
        get() = if (LocalPalette.current == DarkPalette) Res.drawable.logo_quizzler_dark
        else Res.drawable.logo_quizzler
}
val OurColors: Palette
    @Composable @ReadOnlyComposable get() = LocalPalette.current


@Composable
fun nunito() = FontFamily(
    Font(Res.font.nunito_bold, FontWeight.Bold),
    Font(Res.font.nunito_extrabold, FontWeight.ExtraBold),
    Font(Res.font.nunito_black, FontWeight.Black)
)
