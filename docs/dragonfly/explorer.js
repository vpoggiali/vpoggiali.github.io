(() => {
  const panels = [
  [
    "cutaway",
    "Inside Dragonfly",
    "Internal layout",
    "0 0 977 860",
    [
      [
        "DraMS",
        "Mass spectrometer",
        "Which molecules are in Titan’s sand? DraMS gives molecules an electric charge and separates the ions by mass-to-charge ratio. The resulting pattern helps scientists identify organic compounds.",
        "#ffad45",
        454,
        605,
        166,
        389,
        "M297 636L321 560L391 563L398 548L444 521L449 510H494L546 605L490 742H305Z"
      ],
      [
        "DrACO",
        "Sample collection",
        "The drills on the landing skids collect grains from the ground. Gas carries the grains through tubes to a cup inside Dragonfly, where DraMS can analyze them.",
        "#ff674d",
        606,
        536,
        810,
        418,
        "M580 522L596 489L615 490L644 540L638 568L671 612L652 625L608 567L573 551Z M603 567L574 703L545 706L518 680L545 706L574 703Z M640 659L574 663L550 719L574 663Z",
        ""
      ],
      [
        "DraGNS",
        "Gamma rays and neutrons",
        "DraGNS measures gamma rays and neutrons from the ground. They reveal which elements are present across a wider area than the drills can sample.",
        "#ca99ff",
        520,
        294,
        792,
        113,
        "M506 278H538L530 308L501 313Z M698 630L720 646L695 701H672Z M667 720L697 729L673 762H646Z"
      ],
      [
        "DraGMet",
        "Weather and geophysics",
        "Sensors around the lander measure conditions in Titan’s atmosphere and at the surface. A seismometer listens for vibrations that could reveal what lies beneath the landing site.",
        "#ffe45d",
        233,
        687,
        156,
        790,
        "M195 683L302 670V694L195 699Z M225 210L231 205L264 245L257 250Z M852 244L896 205L904 213L857 250Z M94 634L142 605L150 614L102 643Z M736 604L744 600L773 638L766 642Z"
      ],
      [
        "DragonCam",
        "Science camera suite",
        "The cameras connect two scales of exploration. Aerial images show how dunes and other landforms fit together, while close views reveal the texture of individual grains.",
        "#57bdff",
        536,
        426,
        182,
        116,
        "M510 410H555L564 441H511Z M492 505L501 473H541L534 515H494Z M628 357H665V406H630Z M611 431H640L655 459L643 484H619Z M414 436L446 430L464 459L452 485L421 464Z M279 780L309 749L339 766L300 798Z M320 789H355L340 845H315Z M368 795H408L400 850H379Z M414 795H453L465 849H430Z M444 767L456 747L499 768L486 793Z M470 790H494V848H465Z"
      ]
    ]
  ],
  [
    "exterior",
    "Outside Dragonfly",
    "View from below",
    "75 -5 750 660",
    [
      [
        "Lidar",
        "Laser ranging",
        "A pulse of laser light travels to the ground and back. Its travel time gives the distance. Comparing many returns lets Dragonfly map slopes and find a safe place to land.",
        "#ffc344",
        388,
        226,
        203,
        117,
        "M371 232a13 11 0 1 0 26 0a13 11 0 1 0 -26 0 M385 219a13 11 0 1 0 26 0a13 11 0 1 0 -26 0"
      ],
      [
        "Forward",
        "Forward science cameras",
        "These cameras look ahead across the terrain. A pair of images taken from slightly different positions lets scientists judge the shape and distance of features in front of the lander.",
        "#56bdff",
        366,
        142,
        208,
        52,
        "M350 128H380V153H350Z M503 124H545V160H503Z"
      ],
      [
        "Side",
        "Side science cameras",
        "Looking to either side extends the view beyond the forward cameras. Scientists can compare nearby terrain with the landscape along Dragonfly’s flight path.",
        "#67e2d9",
        550,
        125,
        688,
        51,
        "M542 107L558 118L552 149L542 144Z M343 110L351 123L348 145L339 135Z"
      ],
      [
        "Navigation",
        "Navigation cameras",
        "Dragonfly tracks features from one image to the next to estimate how it moves over the ground. An internal inertial measurement unit, hidden in this view, also senses acceleration and rotation.",
        "#c397ff",
        461,
        188,
        691,
        182,
        "M401 170H440V204H401Z M454 170H491V204H454Z"
      ],
      [
        "Pressure",
        "Pressure sensors",
        "Air pressure falls as Dragonfly climbs. During flight these measurements help track changes in altitude. On the ground they help the team follow Titan’s weather.",
        "#ffe45d",
        478,
        324,
        694,
        369,
        "M468 324a10 7 0 1 0 20 0a10 7 0 1 0 -20 0"
      ],
      [
        "Downward",
        "Downward science cameras",
        "These cameras look straight at the surface. Images taken during descent connect broad features seen from the air with the patch of ground Dragonfly will sample.",
        "#57bdff",
        379,
        450,
        207,
        550,
        "M358 438H395V462H358Z M509 439H542V459H509Z M500 482a15 13 0 1 0 30 0a15 13 0 1 0 -30 0"
      ]
    ]
  ]
];
  for (const [id, title, view, box, items] of panels) {
    const panel = document.getElementById('df-'+id);
    const svg = panel.querySelector('svg');
    const outer = id === 'exterior';
    const s = outer ? .79 : 1;
    const keys = ['ArrowLeft','ArrowRight','Home','End'];
    const heading = (tag,name) => outer ? name : tag+' · '+name;
    const measure = document.createElement('canvas').getContext('2d');
    measure.font = 'bold 32px Arial, sans-serif';
    const art = items.map(([tag,name,description,color,x,y,lx,ly,path],i)=>{
      const label = heading(tag,name);
      const lines = [''];
      for (const word of label.split(' ')) {
        const last = lines.length - 1;
        const next = (lines[last]+' '+word).trim();
        if (measure.measureText(next).width > 280) lines.push(word);
        else lines[last] = next;
      }
      const w = Math.ceil(Math.max(...lines.map(line=>measure.measureText(line).width))) + 36;
      const h = 38*lines.length + 22;
      const [left,top,width,height] = box.split(' ').map(Number);
      const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
      lx = clamp(lx,left+w*s/2+12,left+width-w*s/2-12);
      ly = clamp(ly,top+h*s/2+12,top+height-h*s/2-12);
      const angle = Math.atan2(y-ly,x-lx);
      const tx=x-31*s*Math.cos(angle), ty=y-31*s*Math.sin(angle);

      return {
        region: '<path data-part="'+i+'" class="part" d="'+path+'" style="--accent:'+color+'"/>',
        button: `<g data-part="${i}" class="point" role="button" aria-label="${tag} — ${name}" tabindex="0" transform="translate(${x} ${y}) scale(${s})" style="--accent:${color}">
          <circle r="39" fill="transparent"/><circle class="ring" r="21"/><circle class="pin" r="9"/></g>`,
        arrow: `<g class="pointer" aria-hidden="true" style="color:${color}">
          <path d="M${lx} ${ly}L${tx} ${ty}" stroke="#000" stroke-width="${9*s}"/>
          <path d="M${lx} ${ly}L${tx} ${ty}" stroke="currentColor" stroke-width="${5*s}"/>
          <path transform="translate(${tx} ${ty}) rotate(${angle*180/Math.PI}) scale(${s})" fill="currentColor" d="M6 0L-23 -14L-17 0L-23 14Z"/>
          <g transform="translate(${lx} ${ly}) scale(${s})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="9" fill="#080a0c" stroke="currentColor" stroke-width="2"/>
          <text fill="currentColor" font-family="Arial, sans-serif" font-size="32" font-weight="bold" text-anchor="middle">${lines.map((line,j)=>`<tspan x="0" y="${11+(j-(lines.length-1)/2)*38}">${line}</tspan>`).join(' ')}</text></g></g>`
      };
    });
    svg.insertAdjacentHTML('beforeend',['region','button','arrow'].map(key=>art.map(item=>item[key]).join('')).join(''));
    const points=[...svg.querySelectorAll('.point')];
    const nameEl=panel.querySelector('h4'), copy=panel.querySelector('p'), count=panel.querySelector('output');
    let current=-1;
    function select(index){
      index=(index+items.length)%items.length;
      if(index===current)return;
      current=index;
      const [tag,name,description,color]=items[index];
      for(const kind of ['part','point','pointer']){
        svg.querySelectorAll('.'+kind).forEach((node,i)=>{
          node.classList.toggle('on',i===index);
          if(kind==='point')node.setAttribute('aria-pressed',String(i===index));
        });
      }
      nameEl.textContent=heading(tag,name);
      nameEl.style.color=color;
      copy.textContent=description;
      count.textContent=(index+1)+' / '+items.length;
    }
    for(const el of svg.querySelectorAll('[data-part]')){
      const pick=()=>select(Number(el.dataset.part));
      el.addEventListener('pointerenter',pick);
      el.addEventListener('focus',pick);
      el.addEventListener('click',pick);
      el.addEventListener('keydown',event=>{
        if(event.key==='Enter'||event.key===' '){event.preventDefault();pick();return;}
        if(!keys.includes(event.key))return;
        event.preventDefault();
        select(event.key==='Home'?0:event.key==='End'?items.length-1:current+(event.key==='ArrowLeft'?-1:1));
        points[current].focus({preventScroll:true});
      });
    }
    panel.querySelectorAll('button').forEach((button,i)=>button.addEventListener('click',()=>select(current+(i?1:-1))));
    select(0);
  }
})();