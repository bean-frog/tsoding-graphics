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

// const vs = [
// 	{x:0.25, y:0.25, z:0.25 },
// 	{x:-0.25, y:0.25, z:0.25},
// 	{x:-0.25, y:-0.25, z:0.25},
// 	{x:0.25, y:-0.25, z:0.25},
// 	
// 	{x:0.25, y:0.25, z:-0.25 },
// 	{x:-0.25, y:0.25, z:-0.25},
// 	{x:-0.25, y:-0.25, z:-0.25},
// 	{x:0.25, y:-0.25, z:-0.25},
// ]
// const fs = [
// 	[0,1,2,3],
// 	[4,5,6,7],
// 	[0,4],
// 	[1,5],
// 	[2,6],
// 	[3,7]
// 
// ]
const vs = [
  // Outer boundary square (floor)
  {x: -1, y: 0, z: -1}, // 0
  {x: 1, y: 0, z: -1},  // 1
  {x: 1, y: 0, z: 1},   // 2
  {x: -1, y: 0, z: 1},  // 3
  
  // Outer boundary square (top)
  {x: -1, y: 1, z: -1}, // 4
  {x: 1, y: 1, z: -1},  // 5
  {x: 1, y: 1, z: 1},   // 6
  {x: -1, y: 1, z: 1},  // 7
  
  // Inner wall 1 (vertical left) - bottom
  {x: -0.5, y: 0, z: -1},   // 8
  {x: -0.5, y: 0, z: 0},    // 9
  // Inner wall 1 - top
  {x: -0.5, y: 1, z: -1},   // 10
  {x: -0.5, y: 1, z: 0},    // 11
  
  // Inner wall 2 (horizontal middle) - bottom
  {x: -0.5, y: 0, z: 0},    // 12
  {x: 0.5, y: 0, z: 0},     // 13
  // Inner wall 2 - top
  {x: -0.5, y: 1, z: 0},    // 14
  {x: 0.5, y: 1, z: 0},     // 15
  
  // Inner wall 3 (vertical right) - bottom
  {x: 0.5, y: 0, z: 0},     // 16
  {x: 0.5, y: 0, z: 1},     // 17
  // Inner wall 3 - top
  {x: 0.5, y: 1, z: 0},     // 18
  {x: 0.5, y: 1, z: 1},     // 19
  
  // Inner wall 4 (horizontal bottom-right) - bottom
  {x: 0, y: 0, z: -0.5},    // 20
  {x: 1, y: 0, z: -0.5},    // 21
  // Inner wall 4 - top
  {x: 0, y: 1, z: -0.5},    // 22
  {x: 1, y: 1, z: -0.5},    // 23
];

const fs = [
  [0, 1, 2, 3],      // Outer boundary floor
  [4, 5, 6, 7],      // Outer boundary top
  [0, 4], [1, 5], [2, 6], [3, 7],  // Outer boundary vertical edges
  
  // Inner wall 1
  [8, 9, 11, 10],    // Wall face
  [8, 10], [9, 11],  // Vertical edges
  
  // Inner wall 2
  [12, 13, 15, 14],  // Wall face
  [12, 14], [13, 15], // Vertical edges
  
  // Inner wall 3
  [16, 17, 19, 18],  // Wall face
  [16, 18], [17, 19], // Vertical edges
  
  // Inner wall 4
  [20, 21, 23, 22],  // Wall face
  [20, 22], [21, 23], // Vertical edges
];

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
	return translate_z(
		translate_y(
			translate_x(
				rotate_xz(v, angle),
				dx
			),
			dy
		),
		dz
	)
}

function frame() {
	const dt = 1/FPS
	//dz += 1*dt
	angle += RS_FACTOR*Math.PI*dt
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
