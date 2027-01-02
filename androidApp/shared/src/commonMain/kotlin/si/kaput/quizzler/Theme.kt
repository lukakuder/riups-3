package si.kaput.quizzler

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import org.jetbrains.compose.resources.DrawableResource
import org.jetbrains.compose.resources.Font
import quizzler.shared.generated.resources.Res
import quizzler.shared.generated.resources.logo_quizzler
import quizzler.shared.generated.resources.logo_quizzler_dark
import quizzler.shared.generated.resources.nunito_black
import quizzler.shared.generated.resources.nunito_bold
import quizzler.shared.generated.resources.nunito_extrabold

enum class ThemeMode {
    System,
    Light,
    Dark,
}

var currentThemeMode by mutableStateOf(ThemeMode.System)
    private set

fun setThemeMode(mode: ThemeMode) {
    currentThemeMode = mode
}

private val isDarkTheme: Boolean
    @Composable @ReadOnlyComposable
    get() = currentThemeMode == ThemeMode.Dark ||
            (currentThemeMode == ThemeMode.System && isSystemInDarkTheme())

val OurColors: Palette
    @Composable @ReadOnlyComposable
    get() = if (isDarkTheme) DarkPalette else LightPalette

val OurImages: ThemeImages
    @Composable @ReadOnlyComposable
    get() = if (isDarkTheme) DarkImages else LightImages

@Composable
fun OurTheme(
    content: @Composable () -> Unit,
) {
    content()
}

@Immutable
data class Palette(
    val Background: Color = Color(0xFFF3F6FB),
    val Surface: Color = Color.White,
    val Text: Color = Color(0xFF172133),
    val AccentContainer: Color = Color(0xFFEFF4FF),
    val Primary: Color = Color(0xFF3B67E5),
    val DarkBlue: Color = Color(0xFF2850C7),
    val AccentSubtle: Color = Color(0xFFEBF1FF),
    val BorderSubtle: Color = Color(0xFFE1E8F2),
    val JoinCard: Color = Color(0xFFFDB827),
    val JoinCardPressed: Color = Color(0xFFD99A0B),
    val JoinCardSubtle: Color = Color(0xFFFFF1CC),
    val CreateQuizCard: Color = Color(0xFF06B472),
    val CreateQuizCardPressed: Color = Color(0xFF048A58),
    val Danger: Color = Color(0xFFC93B47),
    val TextSecondary: Color = Color(0xFF64748B),
    val Bronze: Color = Color(0xFFCD7F32),
    val Silver: Color = Color(0xFFB0BEC5),
    val Gold: Color = Color(0xFFD4AF37),
    val GoldRowBg: Color = Color(0xFFFFF7E0),
    val SilverRowBg: Color = Color(0xFFF1F4F8),
    val BronzeRowBg: Color = Color(0xFFFFEFE5),
    val SurfaceElevated: Color = Color(0xFF1E293B),
    val Gray: Color = Color.Gray,
    val White: Color = Color.White,
    val Black: Color = Color.Black,
)

val LightPalette = Palette()

val DarkPalette = Palette(
    Background = Color(0xFF0F1524),
    Surface = Color(0xFF161D30),
    SurfaceElevated = Color(0xFF1E2740),
    Text = Color(0xFFE8ECF7),
    TextSecondary = Color(0xFF9AA5BE),

    Primary = Color(0xFF5B7CFA),
    DarkBlue = Color(0xFF4263EB),
    AccentContainer = Color(0xFF17233F),
    AccentSubtle = Color(0xFF1C2B52),
    BorderSubtle = Color(0xFF2A3652),

    GoldRowBg = Color(0xFF332B16),
    SilverRowBg = Color(0xFF20283A),
    BronzeRowBg = Color(0xFF32231B),

    JoinCard = Color(0xFFD99614),
    JoinCardPressed = Color(0xFFB57A0B),
    JoinCardSubtle = Color(0xFF362B12),

    CreateQuizCard = Color(0xFF059660),
    CreateQuizCardPressed = Color(0xFF04784D),

    Danger = Color(0xFFC92A42),
)

@Immutable
data class ThemeImages(
    val Logo: DrawableResource = Res.drawable.logo_quizzler,
)

val LightImages = ThemeImages()

val DarkImages = ThemeImages(
    Logo = Res.drawable.logo_quizzler_dark,
)

@Composable
fun nunito() = FontFamily(
    Font(Res.font.nunito_bold, FontWeight.Bold),
    Font(Res.font.nunito_extrabold, FontWeight.ExtraBold),
    Font(Res.font.nunito_black, FontWeight.Black)
)