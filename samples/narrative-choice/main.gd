extends Control

const Journal = preload("res://journal.gd")
const PASSAGES = {
	"dock": ["One lantern left", "Fog has swallowed the ferry. From the dock you hear an oar strike stone. Your lantern has oil for one crossing."],
	"bell": ["A sound across the water", "You ring the harbor bell. The ferryman answers with three strokes of his oar, and rows toward the sound. You keep the lantern for the walk home."],
	"light": ["A line of gold", "You set the lantern on the breakwater. A gold line stretches across the water. The ferry follows it home, and the last flame goes out."]
}

var save_prefix := "user://lantern-slot-"
var journal
@onready var bell: Button = %Bell
@onready var light: Button = %Light
@onready var restart: Button = %Restart


func _ready() -> void:
	journal = Journal.new(save_prefix)
	bell.pressed.connect(choose.bind("bell"))
	light.pressed.connect(choose.bind("light"))
	restart.pressed.connect(start_again)
	render()


func choose(ending: String) -> void:
	if journal.state == "dock":
		commit(ending)


func start_again() -> void:
	if journal.state != "dock":
		commit("dock")


func commit(next_state: String) -> void:
	if journal.save(next_state):
		render()
	else:
		%Status.text = "Couldn’t save this step. Check local storage and try again."


func render() -> void:
	var passage: Array = PASSAGES[journal.state]
	%Heading.text = passage[0]
	%Body.text = passage[1]
	var on_dock: bool = journal.state == "dock"
	bell.visible = on_dock
	light.visible = on_dock
	restart.visible = not on_dock
	%Status.text = "" if journal.revision == 0 else "Progress saved on this device."
