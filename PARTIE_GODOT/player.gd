extends CharacterBody2D

@export var speed := 200.0
@onready var anim := $AnimationPlayer  # Assure-toi que le node s'appelle AnimationPlayer

func _physics_process(_delta):
	var direction := Vector2.ZERO
	
	# Détection des touches
	if Input.is_action_pressed("haut"):
		direction.y -= 1
	if Input.is_action_pressed("bas"):
		direction.y += 1
	if Input.is_action_pressed("gauche"):
		direction.x -= 1
	if Input.is_action_pressed("droite"):
		direction.x += 1
	
	# Normalisation pour diagonales
	if direction != Vector2.ZERO:
		direction = direction.normalized()
	
	# Déplacement
	velocity = direction * speed
	move_and_slide()
	
	# 🎞 Gestion des animations avec AnimationPlayer
	if direction == Vector2.ZERO:
		if anim.current_animation != "idle":
			anim.play("idle")
	else:
		if abs(direction.x) > abs(direction.y):
			if direction.x > 0:
				if anim.current_animation != "droite":
					anim.play("droite")
			else:
				if anim.current_animation != "gauche":
					anim.play("gauche")
		else:
			if direction.y > 0:
				if anim.current_animation != "bas":
					anim.play("bas")
			else:
				if anim.current_animation != "haut":
					anim.play("haut")
