# Carry Clock

[Download the NES sample](./carry-clock.nes?raw=true) · [Source and build files](./source.zip?raw=true)

![Two frames of the walking drum machine followed by the input screen](preview.gif)

Carry Clock is a small input test for a musician evaluating a custom character on a Polyend Tracker Mini. Open the ROM from a compatible NES emulator. On the Mini, the manufacturer's manual describes launching NES games from the microSD card's games folder in the File menu.

On opening, the little drum machine loops. Press a mapped NES button to wake it. Release the buttons and wait 1,800 frames (about 30 seconds at 60 Hz) for the loop to return. These behaviors run inside the game. Boot-time display, inactivity elsewhere on the device and the proposed platformer would each require separate work.

I verified the ROM with JSNES 3.1.0, including all eight NES buttons, held input and the idle transition. The preview above shows emulator output with shortened timing. I have not tested a physical Tracker Mini.

To rebuild, unpack the source archive and run the following from that directory with Python/Pillow and cc65 installed.

```sh
python art.py
ca65 clock.s -o clock.o
ld65 -C nrom.cfg clock.o -o carry-clock.nes
```

[Polyend Tracker Mini manual, Games](https://polyend-website.fra1.digitaloceanspaces.com/wp-content/uploads/2023/11/01111159/Polyend-Tracker-Mini-Manual-2v1v0d.pdf#page=325)
