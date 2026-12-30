# AJ's Lootroom logo: an open treasure chest with a die, a card and a pawn bursting out of the light. One source for every size.
def art():
    return '''<g stroke="#22120a" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
<g transform="rotate(-16 168 190)"><rect x="112" y="86" width="116" height="164" rx="14" fill="#fff6e2"/><rect x="128" y="102" width="84" height="72" rx="6" fill="#2f7fd1" stroke-width="6"/><path d="M176 108l-22 32h16l-6 28 26-36h-17z" fill="#ffd95c" stroke-width="5"/><path d="M130 196h80M130 216h52" stroke-width="7"/></g>
<g transform="rotate(12 340 180)"><rect x="284" y="112" width="116" height="116" rx="24" fill="#e4483a"/><g fill="#fff6e2" stroke="none"><circle cx="314" cy="142" r="11"/><circle cx="370" cy="142" r="11"/><circle cx="342" cy="170" r="11"/><circle cx="314" cy="198" r="11"/><circle cx="370" cy="198" r="11"/></g></g>
<path d="M256 52a36 36 0 0 0-24 63c-8 32-28 58-34 110h116c-6-52-26-78-34-110a36 36 0 0 0-24-63z" fill="#8fdc9b"/>
<path d="M92 262l22-52h284l22 52z" fill="#7a3d1b"/>
<path d="M76 258h360v158a22 22 0 0 1-22 22H98a22 22 0 0 1-22-22z" fill="#b5672f"/><path d="M76 258h360v44H76z" fill="#d98a45"/>
<path d="M122 258v180M390 258v180" stroke="#22120a" stroke-width="44"/><path d="M122 262v172M390 262v172" stroke="#ffd95c" stroke-width="27" stroke-linecap="butt"/>
<rect x="214" y="270" width="84" height="92" rx="14" fill="#ffd95c"/><circle cx="256" cy="306" r="12" fill="#22120a" stroke="none"/><path d="M256 310v24" stroke-width="11"/></g>'''
def rays():
    import math
    return ''.join(f'<path d="M256 250L{256+520*math.cos(a-.09):.0f} {250+520*math.sin(a-.09):.0f}L{256+520*math.cos(a+.09):.0f} {250+520*math.sin(a+.09):.0f}z"/>' for a in [math.pi+math.pi*k/8 for k in range(9)])
def full(r=0,s=1.0):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><clipPath id="c"><rect width="512" height="512" rx="{r}"/></clipPath><radialGradient id="g" cx=".5" cy=".46" r=".5"><stop offset="0" stop-color="#fff3b0"/><stop offset=".55" stop-color="#ffc04a"/><stop offset="1" stop-color="#ff6a4d" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#c)"><rect width="512" height="512" fill="#ff6a4d"/><g fill="#ff8a5f">{rays()}</g><rect width="512" height="512" fill="url(#g)"/><g transform="translate(256 256) scale({s}) translate(-256 -248)">{art()}</g></g></svg>'''
# the favicon is a simpler chest: at 16 px the loot would turn to mush
fav='''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#ff6a4d"/><path d="M5 14l2-7h18l2 7z" fill="#fff0a0" stroke="#22120a" stroke-width="2" stroke-linejoin="round"/><path d="M4 14h24v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#a85a26" stroke="#22120a" stroke-width="2" stroke-linejoin="round"/><path d="M13 13h6v7h-6z" fill="#ffd95c" stroke="#22120a" stroke-width="1.800"/></svg>'''
open('logo.svg','w').write(full(112,.96));open('icon-square.svg','w').write(full(0,.92));open('icon-maskable.svg','w').write(full(0,.74));open('favicon.svg','w').write(fav)
