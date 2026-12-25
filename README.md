# Tempo

[Download the latest release](https://github.com/colitogg/Tempo-Chess-Engine/releases/latest) · [View benchmarks against Stockfish 19](Benchmarks.md)

Tempo shows a suggested chess move directly on the board with a green arrow. A small, draggable panel displays the same move in coordinates, such as g1 → f3. You play the moves yourself.

Tempo runs the engine locally on 64-bit Windows and works with Google Chrome and Microsoft Edge. Each position gets three seconds of search time, plus engine startup time.

## Supported boards

- [Chess.com Play Bots](https://www.chess.com/play/computer)
- [Chess.com Analysis](https://www.chess.com/analysis)
- [Lichess Analysis](https://lichess.org/analysis)

Tempo is designed for practice against bots and position analysis. It stays inactive during live games against other people.

## Install

1. Open Releases on this repository and download the Windows x64 ZIP attached to the latest release. GitHub’s automatic source archives omit the Windows executables.
2. Extract the entire ZIP to a permanent folder. Keep `TempoNext.exe`, `TempoBridge.exe`, and `Connect.cmd` together.
3. Run `Connect.cmd` once. It registers the local connector for Chrome and Edge under your Windows account.
4. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
5. Enable **Developer mode**, click **Load unpacked**, and select the extracted Extension folder containing `manifest.json`.
6. Open a supported board or refresh an existing tab. Start a new game from the standard starting position.

The browser starts the connector and engine automatically. You can leave both executables closed.

## Use Tempo

After you make a move, wait for the arrow to update. Drag the panel by its title to reposition it. Click × to hide it and the extension’s toolbar icon to bring it back.

If you open a game in progress or jump to a different position, click **Use FEN**, paste the full six-field FEN for the displayed position, and click **Apply**. The FEN tells Tempo whose turn it is and which special moves are still legal.

## Troubleshooting

| Problem | Solution |
| --- | --- |
| No panel appears | Check that the extension is enabled, open a supported page, and refresh the tab. |
| The panel shows a connection error | Check that both executables are beside `Connect.cmd`, run it again, and click **Retry**. |
| The arrow is out of sync | Use the current position’s FEN, or return to the starting position and choose **Use FEN** → **Reset tracking**. |
| You moved the installation folder | Run `Connect.cmd` from the new location and reload the extension from its new folder. |

## Uninstall

Remove Tempo from your browser’s extensions page. Run `Disconnect.cmd` to remove the connector’s registration from Chrome and Edge, then delete the extracted folder.

## Source and license

Tempo’s engine is based on Stockfish (https://github.com/official-stockfish/Stockfish/tree/84eda064146c63fa3b75464ad423d6bffce4d659) and is distributed under the GNU GPL v3 (Source/Copying.txt). The engine source (Source/), contributor credits (Source/AUTHORS), and build instructions (Source/README.md) are included in the Windows release ZIP. The extension uses chess.js (https://github.com/jhlywa/chess.js) under its BSD license (Extension/chess-license.txt).

To rebuild the Windows engine on Linux with GNU Make and MinGW-w64 GCC 14 POSIX, run the following from the extracted folder containing `Connect.cmd`.

```sh
make -C Source/src -j5 build ARCH=x86-64 COMP=mingw
cp Source/src/stockfish.exe TempoNext.exe
```

The build downloads the required neural network if it is missing. To rebuild the connector on Windows x64 with Go 1.24, run the following from the extracted folder containing `Connect.cmd`.

```powershell
go build -o TempoBridge.exe bridge.go hide_windows.go
```
