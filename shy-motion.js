// One pass on page load. The original SVG stays in place as the home link and final frame.
(() => {
  const logo = document.querySelector('.masthead .brand .logo')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  if (!logo || reduced.matches) return
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const mix = (a,b,t) => a + (b-a)*t
  function ease(value) {
    const t = Math.max(0, Math.min(1, value))
    return t*t*(3-2*t)
  }
  const phase = (time, start, duration) => ease((time-start)/duration)

  // Original letter masters, in the coordinate system of assets/shy.svg.
  // Each segment is an endpoint or a cubic with two controls and an endpoint.
  const S = [
    [98,0],[98,66],[92,66],[88,27,74,6,51,6],[34,6,23,16,23,36],
    [23,56,32,68,60,83],[97,103,106,121,106,148],[106,179,87,200,54,200],
    [32,200,24,193,17,193],[12,193,10,196,10,200],[3,200],[3,128],[9,128],
    [13,171,29,194,54,194],[74,194,86,182,86,161],[86,138,73,127,44,110],
    [15,93,4,77,4,51],[4,19,23,0,51,0],[69,0,78,8,85,8],[88,8,91,5,92,0]
  ]
  // Matching vertices let the two feet of the last H join into the stem of Y.
  const H = [
    [119,0],[182,0],[182,5],[167,5],[167,93],[210,93],[210,5],
    [205,5,200,5,195,5],[195,0],[258,0],[258,5],[252,5,247,5,242,5],
    [242,113],[242,195],[258,195],[258,200],[195,200],[195,195],
    [210,195],[210,100],[167,100],[167,195],[182,195],[182,200],
    [119,200],[119,195],[135,195],[135,116],[135,5],[119,5]
  ]
  const Y = [
    [265,0],[331,0],[331,5],[314,5],[347,100],[347,100],[373,20],
    [376,10,374,5,359,5],[359,0],[401,0],[401,5],[390,5,386,9,382,20],
    [351,113],[351,195],[369,195],[369,200],[335,200],[335,200],
    [335,195],[335,113],[335,113],[335,195],[335,200],[335,200],
    [301,200],[301,195],[319,195],[319,116],[280,5],[265,5]
  ]
  const bang = [[-19,21],[-21,-7,21,-7,19,21],[4,144],[-4,144]]
  function letter(shape) {
    ctx.beginPath()
    ctx.moveTo(...shape[0])
    for (let i=1; i<shape.length; i++) {
      const point = shape[i]
      if (point.length===2) ctx.lineTo(...point)
      else ctx.bezierCurveTo(...point)
    }
    ctx.closePath()
    ctx.fill()
  }
  function dot(x,y,radius) {
    ctx.beginPath()
    ctx.arc(x,y,radius,0,Math.PI*2)
    ctx.fill()
  }

  // Sample the master curves once, retaining sharp corners on the horizontal serifs.
  function outline(shape, offset) {
    const points = []
    let [x,y] = shape[0]
    for (const segment of shape.slice(1)) {
      const [endX,endY] = segment.slice(-2)
      const steps = Math.max(1,Math.ceil(Math.hypot(endX-x,endY-y) * (segment.length===2 ? 0.65 : 1.2)))
      for (let step=0; step<steps; step++) {
        const t = step/steps, u = 1-t
        const coord = (a,b,i) => segment.length===2 ? mix(a,b,t) :
          u**3*a + 3*u*u*t*segment[i] + 3*u*t*t*segment[i+2] + t**3*b
        points.push(waterPoint(coord(x,endX,0),coord(y,endY,1),offset))
      }
      x=endX
      y=endY
    }
    points.push(waterPoint(x,y,offset))
    return points
  }
  function waterPoint(x,y,offset) {
    // The same displacement field as the finished artwork. Pin the outer 5 units.
    const edge = Math.min(y,200-y)
    const body = x<110 ? ease((edge-4)/33) : ease((edge-5)/35)
    const bend = 9.5*Math.exp(-(((edge-21)/12)**2)) * (y<100 ? -1 : 1)
    const dx = (9*Math.sin(y/18+x/83-.9)+3.7*Math.sin(y/33+x/32))*body
      + bend*ease((edge-5)/9)*(x<110 ? .3 : 1-.5*ease((x-340)/40))
    const dy = (7.3*Math.sin(x/35+y/88-.2)+1.5*Math.sin(x/14+y/36))*ease((edge-6)/49)
    return {x:x+offset,y,dx,dy,flow:17*ease((edge-5)/35),angle:y/24-x/72}
  }
  const paths = [outline(S,0),outline(H,2),outline(Y,8)]
  function water(time) {
    const settle = phase(time,90,970)
    const amplitude = phase(time,0,300)*(1-phase(time,340,1060))
    const sweep = time*.0086
    for (const path of paths) {
      ctx.beginPath()
      for (const p of path) {
        const a = p.angle+sweep
        ctx.lineTo(p.x + p.dx*settle + p.flow*amplitude*Math.sin(a),
                   p.y + p.dy*settle + p.flow*amplitude*.25*Math.cos(a))
      }
      ctx.closePath()
      ctx.fill()
    }
  }

  // Keep the SVG's 204-unit height and add less than one letter to its
  // 418-unit width. CSS ties the canvas directly to the original logo.
  const unit = 2
  canvas.width = 543 * unit
  canvas.height = 204 * unit

  function stream(ms) {
    const slant = .235*(1-phase(ms,1470,280))
    const anchor = -42 - 155*(1-phase(ms,0,250)) + 42*phase(ms,970,370)
    ctx.translate(anchor-203,0)
    ctx.transform(1,0,-slant,1,0,0)
    ctx.translate(0,-100)
    letter(S)

    // Feed six full-size Hs past the S. The slanted mask keeps the leading
    // edge clear, and the canvas itself crops the outgoing letters.
    ctx.beginPath()
    ctx.rect(113,-2,460*phase(ms,155,230),204)
    ctx.clip()
    const t = Math.max(0,Math.min(1,(ms-140)/1080))
    const travel = -920*(1-t)**2*(1+1.13*t)
    const exit = 130*phase(ms,1050,250)
    const morph = phase(ms,1110,300)
    ctx.translate(travel,0)
    for (let i=0; i<6; i++) {
      ctx.save()
      if (i===1 && morph>0) {
        letter(H.map((row,k)=>row.map((v,j)=> j%2===0
          ? mix(v+153,Y[k][j]+8,morph)
          : mix(v,Y[k][j],morph))))
      } else {
        ctx.translate(2+i*151+(i>1 ? exit : 0),0)
        letter(H)
      }
      ctx.restore()
    }
    ctx.translate(1054,0)
    letter(bang)
    dot(0,181,19)
    for (let i=0; i<5; i++) dot(51+34*i,188,12)
  }

  logo.after(canvas)
  const waveStart = 1890
  let start
  function frame(now) {
    start ??= now
    const ms = now-start
    if (ms>=waveStart+1400 || reduced.matches) {
      canvas.remove()
      return
    }
    ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.save()
    ctx.translate(canvas.width/2,canvas.height/2)
    ctx.scale(unit,unit)
    ctx.fillStyle = '#63c4f4'
    if (ms<waveStart) stream(ms)
    else {
      ctx.translate(-203,-100)
      water(ms-waveStart)
    }
    ctx.restore()
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
})()
