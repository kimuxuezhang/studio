import random, math
def art(p):
 ink,mid,paper,sun,cream,far,back,front,near=p['color']
 rng=random.Random(974)
 def ribbon(y,depth,amp,color,i):
  pts=[(x,y+amp*math.sin(x/110+i*.95)+amp*.35*math.cos(x/54-i*.8)-(x-560)*depth) for x in range(-40,881,4)]
  coords=' '.join(f'{x},{v:.1f}' for x,v in pts)
  return f'<polygon fill="{color}" points="{coords} 900,470 -40,470"/>'
 def star(x,y,a,c):return f'<path transform="translate({x} {y}) scale({a})" fill="{c}" d="M 0 -12 C1 -4 3 -1 11 0 C3 1 1 4 0 12 C-1 4 -3 1 -11 0 C-3 -1 -1 -4 0 -12Z"/>'
 def pine(x,y,h,c):
  r=f'<path d="M{x:.1f} {y:.1f} v-{h:.1f}" stroke="{c}" stroke-width="{h*.026:.2f}"/>'
  pts=[]
  for j in range(2,17):
   w=h*(j*.010)*rng.uniform(.7,1.2)
   pts.append(f'{x+w:.1f} {y-h+j*h*.052:.1f}')
   pts.append(f'{x+.33*w:.1f} {y-h+(j-1)*h*.052:.1f}')
  l=' '.join(pts)
  return r+f'<path id="n{round(x*1000)}" fill="{c}" d="M{x:.1f} {y-h:.1f}L{l}L{x:.1f} {y:.1f}Z"/><use href="#n{round(x*1000)}" transform="translate({x*2:.1f},0) scale(-1,1)"/>'
 s=f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 420" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" class="art">
 <defs><linearGradient id="sky" x2="0%" y2="95%"><stop stop-color="{paper}"/><stop offset=".65" stop-color="{sun}"/><stop offset="1" stop-color="{cream}"/></linearGradient>
 <linearGradient id="warm" x2="0%" y2="100%"><stop stop-color="#fff6d8"/><stop offset="1" stop-color="{cream}"/></linearGradient>
 <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="3" seed="2" stitchTiles="stitch"/></filter>
 </defs><path d="M0 0H840V420H0Z" fill="url(#sky)"/>
 <g fill="none" stroke="#fff9df" opacity=".62"><circle cx="549" cy="188" r="137"/><circle cx="549" cy="188" r="159"/></g>
 <circle cx="549" cy="188" r="97" fill="url(#warm)"/>
 <path d="M140 177h260l-67 -4 -12 -9 -52 1 -14 7z M579 136h221l-31 -5 -29 -13 -32 3 -10 6 -29 3z" fill="#fffde8" opacity=".56"/>
 """
 for x,y,a in [(338,78,.7),(695,78,.48),(656,43,.42),(385,113,.3),(484,47,.39),(760,60,.25),(286,129,.23)]:s+=star(x,y,a,ink)
 for i in range(21):
  x=rng.randint(315,820);y=rng.randint(16,130);s+=f'<circle cx="{x}" cy="{y}" r="{rng.choice([1,1.2,1.7])}" fill="#fff" opacity=".85"/>'
 s+=f'<path d="M0 275 L205 211 285 229 378 172 400 158 441 192 479 218 557 199 592 174 631 191 676 164 756 233 840 188 V420H0Z" fill="{far}" opacity=".82"/><path d="M314 211 L400 158 435 188 409 177 403 184 387 177 372 192 369 185Z M557 199L592 174 631 191 597 183 594 190 583 185Z" fill="#fffaed" opacity=".7"/>'
 s+=ribbon(233,.085,21,back,2)+ribbon(278,.02,30,front,3)
 s+=f'<path d="M0 269 Q140 243 350 274 Q439 290 509 284 C443 309 570 306 634 322 Q763 368 764 420 H0Z" fill="{near}" opacity=".8"/><path d="M440 299 C540 276 708 262 858 258L858 420H245Z" fill="{front}"/>'
 s+='<path d="M553 272 C520 286 426 290 462 301 C495 311 652 282 659 310 C667 333 494 332 536 358 C556 374 623 366 652 420 H490 C396 330 568 340 624 311 C645 299 494 321 453 304 Q417 294 553 272Z" fill="url(#warm)"/>'
 s+=f'<path d="M8 310 C225 226 356 317 503 367 Q540 382 564 420H0Z" fill="{near}"/><path d="M548 429Q700 312 844 298 V425Z" fill="{near}"/>'
 for i in range(40):
  x=rng.uniform(610,876); y=382-.31*(x-620)+rng.uniform(0,18)
  s+=pine(x,y,rng.uniform(25,83)*((x-600)/230+.34),near)
 for x,y,h in [(738,370,147),(760,368,96),(793,350,178),(678,381,92),(388,362,77),(352,354,115),(414,373,66)]:s+=pine(x,y,h,near)
 s+=f'<g fill="none" stroke="{ink}" stroke-width="1.8" stroke-linecap="round"><path d="M479 132q10 -3 15 5 q3 -8 13 -9 M506 155q7 -3 12 3q4 -6 9 -6 M454 152q7 -4 13 3q4 -6 9 -7"/></g><path d="M0 0H840V420H0Z" filter="url(#paper)" opacity=".13" style="mix-blend-mode:multiply"/></svg>'
 return s

