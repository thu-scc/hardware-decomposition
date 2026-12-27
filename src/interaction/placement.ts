import type {Point} from './callout.js'
import {icon} from './icons.js'

type Target={id:string;label:string;automatic:boolean;offsite?:string}
type Picker={title:string;subject:string;targets:Target[]}

export function createPlacement(canvas:HTMLCanvasElement){
  const guide=document.getElementById('placement-guide')!
  const layer=document.getElementById('placements')!
  const workspace=canvas.closest('.workspace')!
  const markers=new Map<string,HTMLButtonElement>()
  function placement(picker:Picker|null){
    guide.hidden=layer.hidden=!picker
    workspace.classList.toggle('choosing',!!picker)
    markers.clear()
    layer.replaceChildren()
    if(!picker)return
    document.getElementById('placement-title')!.textContent=picker.title
    document.getElementById('placement-detail')!.textContent=picker.subject+' · '+picker.targets.length+' 个可选'
    layer.setAttribute('aria-label',picker.title)
    const cart=document.createElement('div')
    cart.className='cart-options'
    for(const {id,label,automatic,offsite} of picker.targets){
      const node=document.createElement('button')
      node.dataset.command='place'
      node.dataset.id=id
      if(offsite){
        node.textContent=offsite+' · '+label+(automatic?' · 自动完成前置操作':'')
        cart.append(node)
        continue
      }
      node.hidden=true
      node.className='mount-point'
      node.innerHTML='<i></i>'+icon('plus')
      const caption=document.createElement('span')
      caption.textContent=label
      if(automatic){
        const note=document.createElement('small')
        note.textContent='自动完成前置操作'
        caption.append(note)
      }
      node.setAttribute('aria-label',label+(automatic?'，自动完成前置操作':''))
      node.append(caption)
      markers.set(id,node)
      layer.append(node)
    }
    if(cart.childElementCount){
      layer.append(cart)
      cart.style.top=guide.offsetTop+guide.offsetHeight+8+'px'
    }
  }
  // Keep all targets individually clickable even when two mounting holes
  // project to the same pixels. A displaced button keeps a leader to its hole.
  function project(point:(id:string)=>Point|null){
    const w=canvas.clientWidth,h=canvas.clientHeight
    const used:Point[]=[]
    const origin=canvas.getBoundingClientRect()
    // The placement guide replaces the model title. The toolbar and the
    // offsite-cord buttons remain interactive and can cover a displaced +.
    const reserved=Array.from(workspace.querySelectorAll<HTMLElement>('#placement-guide,.dock,.cart-options'),el=>{
      const r=el.getBoundingClientRect()
      return {left:r.left-origin.left-15,right:r.right-origin.left+15,
              top:r.top-origin.top-15,bottom:r.bottom-origin.top+15}
    })
    for(const [id,button] of markers){
      const p=point(id)
      if(!p||p.x<0||p.x>w||p.y<0||p.y>h){
        button.hidden=true
        continue
      }
      const baseX=Math.max(14,Math.min(w-14,p.x)),baseY=Math.max(14,Math.min(h-14,p.y))
      let x=baseX,y=baseY
      const fits=()=>x>=13&&x<w-12&&y>=13&&y<h-12&&
        reserved.every(r=>x<r.left||x>r.right||y<r.top||y>r.bottom)&&
        used.every(q=>(x-q.x)**2+(y-q.y)**2>=25**2)
      if(!fits()){
        search:for(let ring=1;ring<=Math.ceil(Math.hypot(w,h)/27);ring++){
          for(let i=0;i<8*ring;i++){
            const angle=(Math.PI/4)*i/ring
            x=baseX+27*ring*Math.sin(angle)
            y=baseY+27*ring*Math.cos(angle)
            if(fits())break search
          }
        }
      }
      used.push({x,y})
      button.hidden=false
      button.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)'
      button.classList.toggle('below',y<85)
      button.style.setProperty('--shift',Math.max(96-x,Math.min(0,w-96-x))+'px')
      const leader=button.firstElementChild as HTMLElement
      const d=Math.hypot(p.x-x,p.y-y)
      leader.hidden=d<12
      if(!leader.hidden){
        leader.style.width=d+'px'
        leader.style.transform='rotate('+Math.atan2(p.y-y,p.x-x)+'rad)'
      }
    }
  }
  return {placement,project}
}
