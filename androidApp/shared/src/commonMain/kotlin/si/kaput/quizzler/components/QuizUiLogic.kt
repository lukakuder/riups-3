package si.kaput.quizzler.components

import si.kaput.quizzler.common.PlayerScore

data class WaitingLobbyDisplay(
    val visiblePlayers: List<String>,
    val overflowCount: Int,
)

fun computeWaitingLobbyGrid(
    players: List<String>,
    currentPlayerName: String,
    maxVisibleTiles: Int = 12,
): WaitingLobbyDisplay {
    val safeMax = maxVisibleTiles.coerceAtLeast(2)
    if (players.size <= safeMax) {
        return WaitingLobbyDisplay(visiblePlayers = players, overflowCount = 0)
    }

    val slotsForNames = safeMax - 1
    val ordered = if (currentPlayerName.isNotBlank() && currentPlayerName in players) {
        val currentIdx = players.indexOf(currentPlayerName)
        if (currentIdx < slotsForNames) {
            players.take(slotsForNames)
        } else {
            listOf(currentPlayerName) + players.filterIndexed { index, _ -> index != currentIdx }
                .take(slotsForNames - 1)
        }
    } else {
        players.take(slotsForNames)
    }

    return WaitingLobbyDisplay(
        visiblePlayers = ordered,
        overflowCount = players.size - ordered.size,
    )
}

fun formatOverflowPlayersLabel(overflowCount: Int): String = when (overflowCount) {
    1 -> "In še 1 drug"
    2 -> "In še 2 druga"
    3, 4 -> "In še $overflowCount drugi"
    else -> "In še $overflowCount drugih"
}

fun formatQuizCodeDisplay(rawDigits: String): String {
    val digits = rawDigits.filter { it.isDigit() }.take(6)
    return if (digits.length > 3) {
        "${digits.take(3)} ${digits.drop(3)}"
    } else {
        digits
    }
}

fun findPlayerRank(leaderboard: List<PlayerScore>, playerName: String): Int? {
    if (playerName.isBlank()) return null
    val index = leaderboard.indexOfFirst { it.player == playerName }
    return if (index >= 0) index + 1 else null
}
