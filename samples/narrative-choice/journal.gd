extends RefCounted

const STATES = ["dock", "bell", "light"]
const MAX_REVISION = 1000000000

var base_path: String
var revision: int = 0
var state: String = "dock"


func _init(path: String) -> void:
	base_path = path
	for slot in range(2):
		var entry := read_slot(slot)
		if entry.get("revision", 0) > revision:
			revision = entry.revision
			state = entry.state


func read_slot(slot: int) -> Dictionary:
	var path := base_path + str(slot) + ".json"
	if not FileAccess.file_exists(path):
		return {}
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null or file.get_length() > 1024:
		return {}
	var json := JSON.new()
	if json.parse(file.get_as_text()) != OK:
		return {}
	var data = json.data
	if not data is Dictionary or not data.get("state") in STATES:
		return {}
	var number = data.get("revision")
	if not (number is float or number is int):
		return {}
	if number < 1 or number > MAX_REVISION or number != int(number) or int(number) % 2 != slot:
		return {}
	return {"revision": int(number), "state": data.state}


func save(next_state: String) -> bool:
	if not next_state in STATES or revision >= MAX_REVISION:
		return false
	if state == next_state:
		return true
	var next_revision := revision + 1
	var slot := next_revision % 2
	var file := FileAccess.open(base_path + str(slot) + ".json", FileAccess.WRITE)
	if file == null:
		return false
	file.store_string(JSON.stringify({"revision": next_revision, "state": next_state}))
	file.flush()
	var write_ok := file.get_error() == OK
	file.close()
	var entry := read_slot(slot)
	if not write_ok or entry.get("revision") != next_revision or entry.get("state") != next_state:
		return false
	state = next_state
	revision = next_revision
	return true
