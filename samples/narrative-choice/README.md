# The Last Lantern

An original one-minute branching story for a 390 × 844 portrait screen. Ring a harbor bell or light a breakwater to guide a ferry through the fog. Close the game, launch it again and the ending you chose is still there. **Play again** saves a fresh start.

![Godot viewport showing the opening passage and its two choices](preview.png)

## Play

Open `project.godot` in Godot 4.5.1 and press F6 with `main.tscn` open, or press F5 to launch the project. From this folder, the command is `godot --path .`. The scene uses built-in Godot controls and original text.

## How the save works

Two small JSON files in Godot’s local `user://` folder take turns holding the latest choice. A transition becomes visible after the new file has been flushed, closed and read back. On launch the game selects the highest valid revision. When a write is interrupted, the previous complete revision can be recovered. If both files are missing or unreadable the story opens at the dock. Each ending has its own state and heading. The restart control occupies a separate touch area so a second tap at the choice position cannot restart the story.

## Reproduce the checks

Run these commands in this folder with the Godot executable on your PATH. Use a fresh case name each time you run the last two commands as a pair.

```shell
godot --headless --path . --script res://verify.gd
godot --headless --path . --script res://verify.gd -- --write-case=ferry01
godot --headless --path . --script res://verify.gd -- --read-case=ferry01
```

The test sends pointer press and release events at each button’s rendered coordinates. It covers both endings, duplicate taps, saved restarts, a truncated save, retry after corruption and a failed write. The paired commands run in independent engine processes and share a test-only save. Run the first command with the display enabled and add `-- --screenshot=preview.png` to capture the rendered opening screen.

## Verified scope

Godot 4.5.1 stable official `f62fdbde1`, Windows. The headless suite passed 14 checks. Two independent process launches passed four additional checks. A graphics-enabled run passed 15 checks including capture of the 390 × 844 viewport on Intel Arc graphics. Physical phone input, mobile suspend/resume and native packaging still require device testing. The journal assumes a single running game and local storage.

[Godot 4.5.1 release and official binaries](https://github.com/godotengine/godot-builds/releases/tag/4.5.1-stable)
