package si.kaput.quizzler

import si.kaput.quizzler.common.PlayerScore
import si.kaput.quizzler.components.computeWaitingLobbyGrid
import si.kaput.quizzler.components.findPlayerRank
import si.kaput.quizzler.components.formatOverflowPlayersLabel
import si.kaput.quizzler.components.formatQuizCodeDisplay
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

class QuizUiLogicTest {

    @Test
    fun waitingLobbyGridShowsAllWhenWithinLimit() {
        val players = listOf("Urban", "Tilen", "Luka", "David")
        val display = computeWaitingLobbyGrid(players, currentPlayerName = "Urban", maxVisibleTiles = 12)
        assertEquals(players, display.visiblePlayers)
        assertEquals(0, display.overflowCount)
    }

    @Test
    fun waitingLobbyGridComputesOverflowAndKeepsCurrentPlayerVisible() {
        val players = (1..18).map { "Igralec$it" }
        val display = computeWaitingLobbyGrid(players, currentPlayerName = "Igralec16", maxVisibleTiles = 12)
        assertEquals(11, display.visiblePlayers.size)
        assertEquals(7, display.overflowCount)
        assertTrue("Igralec16" in display.visiblePlayers)
    }

    @Test
    fun formatOverflowPlayersLabelUsesSlovenianPluralization() {
        assertEquals("In še 1 drug", formatOverflowPlayersLabel(1))
        assertEquals("In še 2 druga", formatOverflowPlayersLabel(2))
        assertEquals("In še 3 drugi", formatOverflowPlayersLabel(3))
        assertEquals("In še 4 drugi", formatOverflowPlayersLabel(4))
        assertEquals("In še 7 drugih", formatOverflowPlayersLabel(7))
    }

    @Test
    fun formatQuizCodeDisplayFormatsSixDigits() {
        assertEquals("482 913", formatQuizCodeDisplay("482913"))
        assertEquals("482 913", formatQuizCodeDisplay("482-91399"))
        assertEquals("123", formatQuizCodeDisplay("123"))
        assertEquals("", formatQuizCodeDisplay("abc"))
    }

    @Test
    fun findPlayerRankReturnsOneBasedRankOrNull() {
        val board = listOf(
            PlayerScore("David", 9598, 0),
            PlayerScore("Alex", 9240, 0),
            PlayerScore("Urban", 8602, 0),
        )
        assertEquals(1, findPlayerRank(board, "David"))
        assertEquals(3, findPlayerRank(board, "Urban"))
        assertNull(findPlayerRank(board, "Neznan"))
        assertNull(findPlayerRank(board, ""))
    }
}
