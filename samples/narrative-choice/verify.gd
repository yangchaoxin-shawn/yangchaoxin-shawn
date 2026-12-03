extends SceneTree

const STORY = preload("res://main.tscn")
var failures := 0
var checks := 0
var scene
var prefix: String


func _initialize() -> void:
	call_deferred("run")


func check(condition: bool, label: String) -> void:
	checks += 1
	if condition:
		print("PASS ", label)
	else:
		failures += 1
		printerr("FAIL ", label)


func load_scene() -> void:
	if is_instance_valid(scene):
		scene.queue_free()
		await process_frame
	scene = STORY.instantiate()
	scene.save_prefix = prefix
	root.add_child(scene)
	await process_frame
	await process_frame


func click_at(point: Vector2) -> void:
	var motion := InputEventMouseMotion.new()
	motion.position = point
	root.push_input(motion, true)
	for down in [true, false]:
		var event := InputEventMouseButton.new()
		event.position = point
		event.button_index = MOUSE_BUTTON_LEFT
		event.pressed = down
		root.push_input(event, true)
	await process_frame


func midpoint(button: Button) -> Vector2:
	return button.get_global_rect().get_center()


func run() -> void:
	# Each run uses its own files, never the player's production save.
	prefix = "user://test-%s-%s-" % [OS.get_process_id(), Time.get_ticks_usec()]
	for option in OS.get_cmdline_user_args():
		if option.begins_with("--write-case=") or option.begins_with("--read-case="):
			await verify_process_restart(option)
			return
	await load_scene()
	var first_point := midpoint(scene.bell)
	var second_point := midpoint(scene.light)
	check(scene.bell.visible and scene.light.visible and not scene.restart.visible, "both choices visible at launch")
	check(root.get_visible_rect().size == Vector2(390, 844) and root.get_visible_rect().has_point(first_point) and root.get_visible_rect().has_point(second_point), "both buttons inside the 390 x 844 viewport")
	for option in OS.get_cmdline_user_args():
		if option.begins_with("--screenshot="):
			await RenderingServer.frame_post_draw
			var img := root.get_texture().get_image()
			check(img != null and img.save_png(option.trim_prefix("--screenshot=")) == OK, "capture real engine viewport")
	await click_at(first_point)
	check(scene.journal.state == "bell" and scene.restart.visible, "first choice reaches the bell ending")
	await click_at(first_point)
	check(scene.journal.revision == 1 and scene.journal.state == "bell", "second tap at same coordinates leaves ending intact")
	await load_scene()
	check(scene.journal.state == "bell" and scene.get_node("%Heading").text == "A sound across the water", "fresh scene resumes the saved ending")
	await click_at(midpoint(scene.restart))
	check(scene.journal.state == "dock" and scene.bell.visible and scene.journal.revision == 2, "play again restores choices and saves the restart")
	await load_scene()
	check(scene.journal.state == "dock" and scene.journal.revision == 2, "fresh scene resumes the saved restart")
	await click_at(second_point)
	check(scene.journal.state == "light" and scene.journal.revision == 3, "second choice reaches its own ending")
	await click_at(second_point)
	check(scene.journal.state == "light" and scene.journal.revision == 3, "repeated second choice is ignored")
	await load_scene()
	check(scene.get_node("%Heading").text == "A line of gold", "fresh scene shows the second ending")
	var partial := FileAccess.open(prefix + "1.json", FileAccess.WRITE)
	partial.store_string('{"revision":')
	partial.close()
	await load_scene()
	check(scene.journal.state == "dock" and scene.journal.revision == 2, "a torn latest write falls back to the previous complete save")
	await click_at(midpoint(scene.light))
	check(scene.journal.state == "light" and scene.journal.revision == 3, "retry replaces the damaged slot")
	await load_scene()
	check(scene.journal.state == "light" and scene.journal.revision == 3, "repaired save loads")
	var real_prefix := prefix
	prefix += "missing-dir/slot-"
	await load_scene()
	await click_at(midpoint(scene.bell))
	check(scene.bell.visible and scene.journal.revision == 0 and scene.get_node("%Status").text.contains("try again"), "failed write keeps choices available and reports failure")
	for slot in range(2):
		DirAccess.remove_absolute(real_prefix + str(slot) + ".json")
	print("%s checks, %s failures" % [checks, failures])
	quit(0 if failures == 0 else 1)


func verify_process_restart(option: String) -> void:
	var case_id := option.get_slice("=", 1)
	if not case_id.is_valid_identifier():
		printerr("Use a new alphanumeric identifier beginning with a letter.")
		quit(1)
		return
	prefix = "user://case-" + case_id + "-"
	await load_scene()
	if option.begins_with("--write-case="):
		check(scene.journal.revision == 0, "new process case starts clean")
		await click_at(midpoint(scene.light))
		check(scene.journal.state == "light" and scene.journal.revision == 1, "first process saves a choice")
	else:
		check(scene.journal.state == "light" and scene.get_node("%Heading").text == "A line of gold", "second engine process resumes the same choice")
		await click_at(midpoint(scene.restart))
		check(scene.journal.state == "dock" and scene.journal.revision == 2, "second process can play again")
		for slot in range(2):
			DirAccess.remove_absolute(prefix + str(slot) + ".json")
	quit(0 if failures == 0 else 1)
