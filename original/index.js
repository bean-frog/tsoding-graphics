const canvas = graphicscanvas
canvas.width = 800
canvas.height = 800

let BACKGROUND = "#101010"
let FOREGROUND = "#50FF50"
let RS_FACTOR = 0.25
let POINT_SIZE = 5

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

const FPS = 60
let dz = 1
let angle = 0

function rotate_xz({x,y,z}, angle) {
	 const c = Math.cos(angle)
	 const s = Math.sin(angle)
	 return {
	 	x: x*c-z*s,
	 	y,
	 	z: x*s+z*c
	 }
}

const vs = [
	{x:0.25, y:0.25, z:0.25 },
	{x:-0.25, y:0.25, z:0.25},
	{x:-0.25, y:-0.25, z:0.25},
	{x:0.25, y:-0.25, z:0.25},
	
	{x:0.25, y:0.25, z:-0.25 },
	{x:-0.25, y:0.25, z:-0.25},
	{x:-0.25, y:-0.25, z:-0.25},
	{x:0.25, y:-0.25, z:-0.25},
]
const fs = [
	[0,1,2,3],
	[4,5,6,7],
	[0,4],
	[1,5],
	[2,6],
	[3,7]

]
function translate_z({x,y,z}, dz) {
	return {x, y,z: z + dz}
}

function frame() {
	const dt = 1/FPS
	//dz += 1*dt
	angle += RS_FACTOR*Math.PI*dt
	clear()
	for (const v of vs) {
		point(screen(project(translate_z(rotate_xz(v, angle), dz))))
	}
	for (const f of fs) {
		for (let i=0; i < f.length; i++) {
			const a = vs[f[i]]
			const b = vs[f[(i+1)%f.length]]
			line(
			screen(project(translate_z(rotate_xz(a, angle), dz))),
			screen(project(translate_z(rotate_xz(b, angle), dz)))
			)
		}
	}
	setTimeout(frame, 1000/FPS)
}
setTimeout(frame, 1000/FPS)
