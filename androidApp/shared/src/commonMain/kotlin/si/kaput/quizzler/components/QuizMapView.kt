package si.kaput.quizzler.components

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

@Composable
expect fun QuizMapView(
    selectedLocation: MapCoordinate?,
    isInteractionLocked: Boolean,
    mapContextGeometryJson: String?,
    questionKey: Int,
    onSelectLocation: (MapCoordinate) -> Unit,
    modifier: Modifier = Modifier,
    showLoadingOverlay: Boolean = true,
    mapCountries: List<String> = emptyList(),
    initialCenterLat: Double = 50.2,
    initialCenterLng: Double = 11.5,
    initialZoom: Double = 3.9,
)
