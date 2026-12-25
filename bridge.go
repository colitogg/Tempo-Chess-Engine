package main

import (
	"bufio"
	"context"
	"encoding/binary"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strings"
	"time"
)

type request struct {
	Moves []string
	FEN   string
	MS    int
}
type response struct {
	Move  string
	Error string
}

var legal = regexp.MustCompile("^[a-h][1-8][a-h][1-8][qrbn]?$")
var fen = regexp.MustCompile("^([prnbqkPRNBQK1-8]+/){7}[prnbqkPRNBQK1-8]+ [wb] (-|[KQkq]{1,4}) (-|[a-h][36]) [0-9]{1,4} [0-9]{1,5}$")

func run() response {
	fail := func(s string) response { return response{Error: s} }
	var size uint32
	if binary.Read(os.Stdin, binary.LittleEndian, &size) != nil || size > 65536 {
		return fail("Bad message")
	}
	buf := make([]byte, size)
	if _, err := io.ReadFull(os.Stdin, buf); err != nil {
		return fail("Incomplete message")
	}
	var q request
	if json.Unmarshal(buf, &q) != nil || !fen.MatchString(q.FEN) || len(q.FEN) > 120 || len(q.Moves) > 3000 {
		return fail("Invalid position")
	}
	for _, s := range q.Moves {
		if !legal.MatchString(s) {
			return fail("Invalid move")
		}
	}
	if q.MS != 250 && q.MS != 1000 && q.MS != 3000 {
		q.MS = 1000
	}
	here, _ := os.Executable()
	ctx, cancel := context.WithTimeout(context.Background(), 25*time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, filepath.Join(filepath.Dir(here), "TempoNext.exe"))
	hide(cmd)
	in, _ := cmd.StdinPipe()
	out, _ := cmd.StdoutPipe()
	if cmd.Start() != nil {
		return fail("Place TempoNext.exe next to TempoBridge.exe.")
	}
	defer func() { in.Close(); cancel(); cmd.Wait() }()
	fmt.Fprintln(in, "uci")
	scan := bufio.NewScanner(out)
	found := false
	for scan.Scan() {
		line := strings.TrimSpace(scan.Text())
		if strings.HasPrefix(line, "id name ") {
			found = strings.Contains(strings.ToLower(line), "tempo next")
		}
		if line == "uciok" {
			if !found {
				return fail("This executable did not identify itself as Tempo Next.")
			}
			fmt.Fprint(in, "setoption name Threads value 1\nsetoption name Hash value 32\nsetoption name Tempo Budget value 1\nisready\n")
		}
		if line == "readyok" && found {
			fmt.Fprintf(in, "position fen %s moves %s\ngo movetime %d\n", q.FEN, strings.Join(q.Moves, " "), q.MS)
		}
		if strings.HasPrefix(line, "bestmove ") && found {
			parts := strings.Fields(line)
			if len(parts) > 1 && legal.MatchString(parts[1]) {
				return response{Move: parts[1]}
			}
			break
		}
	}
	return fail("Tempo Next did not return a move.")
}
func main() {
	data, _ := json.Marshal(run())
	binary.Write(os.Stdout, binary.LittleEndian, uint32(len(data)))
	os.Stdout.Write(data)
}
