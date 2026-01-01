const canvas = graphicscanvas
canvas.width = 800
canvas.height = 800
let BACKGROUND = "#101010"
let FOREGROUND = "#50FF50"
let RS_FACTOR = 0.25
let POINT_SIZE = 5
let dx = 0
let dy = 0
let dz = 1
const FPS = 60
let angle = 0

// Camera position
let camX = 0
let camY = 0
let camZ = -5
const MOVE_SPEED = 2

// Camera rotation
let camYaw = 0  // Left-right rotation
let camPitch = 0  // Up-down rotation
const MOUSE_SENSITIVITY = 0.003

// Key state tracking
const keys = {}
let mouseDown = false

bgselect.addEventListener("input", function() {
	BACKGROUND = bgselect.value
})
fgselect.addEventListener("input", function() {
	FOREGROUND = fgselect.value
})
rsfselect.addEventListener("input", function() {
	RS_FACTOR = rsfselect.value
})
psselect.addEventListener("input", function() {
	POINT_SIZE = psselect.value
})
translatex.addEventListener("input", function() {
	dx = parseFloat(translatex.value)
})
translatey.addEventListener("input", function() {
	dy = parseFloat(translatey.value)
})
translatez.addEventListener("input", function() {
	dz = parseFloat(translatez.value)
})

// Keyboard controls
window.addEventListener("keydown", function(e) {
	keys[e.key.toLowerCase()] = true
})
window.addEventListener("keyup", function(e) {
	keys[e.key.toLowerCase()] = false
})

// Mouse controls for camera rotation
canvas.addEventListener("mousedown", function(e) {
	mouseDown = true
	canvas.style.cursor = "grabbing"
})
window.addEventListener("mouseup", function(e) {
	mouseDown = false
	canvas.style.cursor = "grab"
})
canvas.addEventListener("mousemove", function(e) {
	if (mouseDown) {
		camYaw += e.movementX * MOUSE_SENSITIVITY
		camPitch -= e.movementY * MOUSE_SENSITIVITY
		// Clamp pitch to avoid flipping
		camPitch = Math.max(-Math.PI/2, Math.min(Math.PI/2, camPitch))
	}
})
canvas.style.cursor = "grab"

const ctx = canvas.getContext("2d")

function clear() {
	ctx.fillStyle = BACKGROUND
	ctx.fillRect(0,0,canvas.width, canvas.height)
}

function screen(p) {
	return {
		x: (p.x + 1)/2*canvas.width,
		y: (1-(p.y + 1)/2)*canvas.height
	}
}

function project({x,y,z}) {
	return {
		x: x/z,
		y: y/z
	}
}

function point({x,y}) {
	const s = POINT_SIZE
	ctx.fillStyle = FOREGROUND
	ctx.fillRect(x - s/2, y - s/2, s, s)
}

function line (p1, p2) {
    ctx.strokeStyle = FOREGROUND
	ctx.beginPath();
	ctx.moveTo(p1.x, p1.y)
	ctx.lineTo(p2.x, p2.y)
	ctx.stroke()
}

function rotate_xz({x,y,z}, angle) {
	const c = Math.cos(angle)
	const s = Math.sin(angle)
	return {
		x: x*c-z*s,
		y,
		z: x*s+z*c
	}
}

function rotate_y({x,y,z}, angle) {
	const c = Math.cos(angle)
	const s = Math.sin(angle)
	return {
		x: x*c-z*s,
		y,
		z: x*s+z*c
	}
}

function rotate_x({x,y,z}, angle) {
	const c = Math.cos(angle)
	const s = Math.sin(angle)
	return {
		x,
		y: y*c-z*s,
		z: y*s+z*c
	}
}

function translate_x({x,y,z}, dx) {
	return { x: x + dx, y, z }
}

function translate_y({x,y,z}, dy) {
	return { x, y: y + dy, z }
}

function translate_z({x,y,z}, dz) {
	return { x, y, z: z + dz }
}

function transform(v) {
	// Apply camera rotation (inverse rotation for camera view)
	let transformed = rotate_x(rotate_y(v, -camYaw), -camPitch)
	
	// Apply camera offset (move world opposite to camera movement)
	return translate_z(
		translate_y(
			translate_x(
				transformed,
				dx - camX
			),
			dy - camY
		),
		dz - camZ
	)
}

function updateCamera(dt) {
	const speed = MOVE_SPEED * dt
	
	// Calculate forward/right vectors based on camera rotation
	const forward = {
		x: Math.sin(camYaw),
		y: 0,
		z: Math.cos(camYaw)
	}
	const right = {
		x: Math.cos(camYaw),
		y: 0,
		z: -Math.sin(camYaw)
	}
	
	// WASD for movement relative to camera direction
	if (keys['w']) {
		camX += forward.x * speed
		camZ += forward.z * speed
	}
	if (keys['s']) {
		camX -= forward.x * speed
		camZ -= forward.z * speed
	}
	if (keys['a']) {
		camX -= right.x * speed
		camZ -= right.z * speed
	}
	if (keys['d']) {
		camX += right.x * speed
		camZ += right.z * speed
	}
	
	// Space and Shift for vertical movement
	if (keys[' ']) camY += speed
	if (keys['shift']) camY -= speed
}

function frame() {
	const dt = 1/FPS
	
	updateCamera(dt)
	
	clear()
	
	for (const v of vs) {
		point(screen(project(transform(v))))
	}
	
	for (const f of fs) {
		for (let i = 0; i < f.length; i++) {
			const a = vs[f[i]]
			const b = vs[(f[(i+1)%f.length])]
			line(
				screen(project(transform(a))),
				screen(project(transform(b)))
			)
		}
	}
	
	setTimeout(frame, 1000/FPS)
}

setTimeout(frame, 1000/FPS)
