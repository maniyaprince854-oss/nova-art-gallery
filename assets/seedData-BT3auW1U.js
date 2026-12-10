import{aq as F,ar as K,Z as q,as as f,at as j,au as N,av as B,F as E,aw as u,ax as U,aa as L}from"./index-BHbr9ikm.js";import{I as w,i as z}from"./imageProcessing-DiZgVR7w.js";const v={sheesham:{light:"#a8683f",dark:"#6b3d22",grain:"#4a2814"},mango:{light:"#d4a571",dark:"#a0703f",grain:"#7a4f28"},teak:{light:"#c18a4f",dark:"#86552a",grain:"#5e3a1b"},walnut:{light:"#7d5236",dark:"#46291a",grain:"#2c180d"},acacia:{light:"#b9773d",dark:"#7a4620",grain:"#55300f"},oak:{light:"#dcb684",dark:"#a98153",grain:"#7d5c35"},rosewood:{light:"#8e4a33",dark:"#542417",grain:"#36150c"},pine:{light:"#e6c99a",dark:"#c09a63",grain:"#94713f"}},S={cream:["#fbf6ee","#e9dcc6"],sand:["#f3e7d3","#d8c2a0"],stone:["#eeece6","#cfcbc0"],sage:["#e8ebe0","#c3c9b4"],clay:["#f4e2d6","#d9b9a2"],dusk:["#5a4434","#2a1d14"]},P=(e,t)=>`
<defs>
  <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${e.light}"/><stop offset="1" stop-color="${e.dark}"/></linearGradient>
  <linearGradient id="woodV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${e.light}"/><stop offset="1" stop-color="${e.dark}"/></linearGradient>
  <linearGradient id="woodDark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${e.dark}"/><stop offset="1" stop-color="${e.grain}"/></linearGradient>
  <pattern id="grain" width="260" height="56" patternUnits="userSpaceOnUse">
    <path d="M0 8 Q65 0 130 9 T260 8 M0 22 Q70 15 130 24 T260 22 M0 38 Q60 31 130 40 T260 38 M0 50 Q80 46 130 52 T260 50" fill="none" stroke="${e.grain}" stroke-width="1.5" opacity=".42"/>
  </pattern>
  <pattern id="grainV" width="56" height="260" patternUnits="userSpaceOnUse">
    <path d="M8 0 Q0 65 9 130 T8 260 M24 0 Q17 70 26 130 T24 260 M40 0 Q33 60 42 130 T40 260" fill="none" stroke="${e.grain}" stroke-width="1.5" opacity=".38"/>
  </pattern>
  <radialGradient id="bg" cx=".5" cy=".38" r=".85"><stop offset="0" stop-color="${t[0]}"/><stop offset="1" stop-color="${t[1]}"/></radialGradient>
  <radialGradient id="shadow"><stop offset="0" stop-color="#1a0f08" stop-opacity=".32"/><stop offset="1" stop-color="#1a0f08" stop-opacity="0"/></radialGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>`,o=(e,t,i=!1,r="url(#wood)")=>`<${e} ${t} fill="${r}"/><${e} ${t} fill="url(#${i?"grainV":"grain"})"/>`,m=(e,t,i=.25)=>`<${e} ${t} fill="#1a0f08" opacity="${i}"/>`,p=(e=300,t=765,i=34)=>`<ellipse cx="600" cy="${t}" rx="${e}" ry="${i}" fill="url(#shadow)"/>`,W={chair:()=>`
    ${p(250)}
    ${o("rect",'x="452" y="250" width="28" height="510" rx="6"',!0)}
    ${o("rect",'x="720" y="250" width="28" height="510" rx="6"',!0)}
    ${o("rect",'x="440" y="236" width="320" height="46" rx="12"')}
    ${[505,560,615,670].map(e=>o("rect",`x="${e}" y="282" width="24" height="200" rx="4"`,!0)).join("")}
    ${o("rect",'x="470" y="400" width="260" height="16" rx="4"')}
    ${o("rect",'x="410" y="482" width="380" height="54" rx="12"')}
    ${m("rect",'x="410" y="520" width="380" height="16" rx="6"',.22)}
    ${o("rect",'x="426" y="536" width="30" height="224" rx="6"',!0)}
    ${o("rect",'x="744" y="536" width="30" height="224" rx="6"',!0)}
    ${o("rect",'x="456" y="660" width="288" height="14" rx="4"')}
    <rect x="410" y="482" width="380" height="14" rx="8" fill="url(#sheen)"/>`,table:()=>`
    ${p(360)}
    ${o("polygon",'points="380,560 405,560 396,756 384,756"',!0)}
    ${o("polygon",'points="795,560 820,560 816,756 804,756"',!0)}
    ${o("rect",'x="370" y="672" width="460" height="18" rx="5"')}
    ${m("rect",'x="370" y="684" width="460" height="6" rx="3"',.25)}
    ${o("polygon",'points="315,560 346,560 338,762 322,762"',!0)}
    ${o("polygon",'points="854,560 885,560 878,762 862,762"',!0)}
    ${o("polygon",'points="330,476 870,476 912,520 288,520"')}
    <polygon points="330,476 870,476 912,520 288,520" fill="url(#sheen)"/>
    ${o("rect",'x="288" y="520" width="624" height="42" rx="6"',!1,"url(#woodDark)")}
    ${m("rect",'x="300" y="558" width="600" height="8" rx="3"',.2)}`,stool:()=>`
    ${p(220)}
    ${o("polygon",'points="500,470 528,470 470,758 444,758"',!0)}
    ${o("polygon",'points="672,470 700,470 756,758 730,758"',!0)}
    ${o("polygon",'points="580,470 620,470 618,764 582,764"',!0)}
    ${o("rect",'x="478" y="636" width="244" height="16" rx="6"')}
    ${o("rect",'x="452" y="418" width="296" height="40" rx="8"',!1,"url(#woodDark)")}
    ${o("ellipse",'cx="600" cy="418" rx="148" ry="40"')}
    <ellipse cx="600" cy="412" rx="110" ry="24" fill="url(#sheen)"/>`,clock:()=>`
    <circle cx="612" cy="462" r="238" fill="#1a0f08" opacity=".14"/>
    ${o("circle",'cx="600" cy="450" r="236"')}
    <circle cx="600" cy="450" r="236" fill="none" stroke="#1a0f08" stroke-opacity=".2" stroke-width="4"/>
    <circle cx="600" cy="450" r="186" fill="#f7efe2"/>
    <circle cx="600" cy="450" r="186" fill="none" stroke="#c9b08a" stroke-width="3"/>
    ${Array.from({length:12},(e,t)=>{const i=t*Math.PI/6,r=t%3===0?140:156;return`<line x1="${600+Math.sin(i)*r}" y1="${450-Math.cos(i)*r}" x2="${600+Math.sin(i)*170}" y2="${450-Math.cos(i)*170}" stroke="#3b2618" stroke-width="${t%3===0?8:4}" stroke-linecap="round"/>`}).join("")}
    <line x1="600" y1="450" x2="690" y2="390" stroke="#3b2618" stroke-width="10" stroke-linecap="round"/>
    <line x1="600" y1="450" x2="560" y2="320" stroke="#3b2618" stroke-width="6" stroke-linecap="round"/>
    <circle cx="600" cy="450" r="12" fill="#b08a4a"/>`,shelf:()=>`
    <rect x="335" y="398" width="540" height="18" fill="#1a0f08" opacity=".12"/>
    <rect x="335" y="598" width="540" height="18" fill="#1a0f08" opacity=".12"/>
    <rect x="380" y="300" width="34" height="88" rx="4" fill="#7b8a6a"/><rect x="418" y="286" width="30" height="102" rx="4" fill="#c4a57a"/>
    <rect x="452" y="310" width="26" height="78" rx="4" fill="#5d4a3a"/><rect x="482" y="296" width="32" height="92" rx="4" fill="#a7a08f"/>
    <path d="M700 388 L690 320 Q720 300 750 320 L740 388 Z" fill="#e8dccb"/><path d="M712 318 Q700 260 690 240 M722 316 Q730 250 760 236 M718 318 Q716 270 724 226" stroke="#6b7d55" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="610" cy="560" r="28" fill="#d9c7a8"/><rect x="584" y="560" width="52" height="28" fill="#d9c7a8"/>
    <rect x="690" y="520" width="120" height="68" rx="6" fill="#efe6d6" stroke="#c9b08a" stroke-width="3"/>
    ${o("rect",'x="320" y="388" width="560" height="26" rx="4"')}
    ${o("rect",'x="320" y="588" width="560" height="26" rx="4"')}
    ${m("rect",'x="320" y="406" width="560" height="8" rx="3"',.2)}${m("rect",'x="320" y="606" width="560" height="8" rx="3"',.2)}
    ${o("rect",'x="420" y="414" width="14" height="40"',!0)}${o("rect",'x="766" y="414" width="14" height="40"',!0)}
    ${o("rect",'x="420" y="614" width="14" height="40"',!0)}${o("rect",'x="766" y="614" width="14" height="40"',!0)}`,vase:()=>`
    ${p(150)}
    ${o("path",'d="M555 250 C525 300 530 340 548 384 C455 460 440 620 498 760 L702 760 C760 620 745 460 652 384 C670 340 675 300 645 250 Z"',!0)}
    <path d="M520 470 Q600 450 680 470 M490 560 Q600 538 710 560 M492 650 Q600 628 708 650" fill="none" stroke="#1a0f08" stroke-opacity=".28" stroke-width="5"/>
    ${[505,545,585,625,665].map(e=>`<circle cx="${e+15}" cy="604" r="7" fill="#1a0f08" opacity=".22"/>`).join("")}
    <ellipse cx="600" cy="250" rx="46" ry="13" fill="url(#woodDark)"/>
    <ellipse cx="600" cy="250" rx="30" ry="7" fill="#1a0f08" opacity=".5"/>
    <path d="M560 400 C510 470 500 600 530 740" stroke="#fff" stroke-opacity=".16" stroke-width="18" fill="none" stroke-linecap="round"/>`,bowl:()=>`
    ${p(270,762,30)}
    ${o("ellipse",'cx="600" cy="740" rx="120" ry="20"',!1,"url(#woodDark)")}
    ${o("path",'d="M310 520 Q318 728 600 744 Q882 728 890 520 Z"')}
    <path d="M330 560 Q360 690 520 724" stroke="#fff" stroke-opacity=".15" stroke-width="20" fill="none" stroke-linecap="round"/>
    ${o("ellipse",'cx="600" cy="520" rx="290" ry="74"')}
    <ellipse cx="600" cy="524" rx="262" ry="60" fill="url(#woodDark)"/>
    <ellipse cx="600" cy="524" rx="262" ry="60" fill="url(#grain)"/>
    <circle cx="520" cy="520" r="30" fill="#c43c2f"/><circle cx="586" cy="508" r="32" fill="#e0a43a"/><circle cx="656" cy="522" r="30" fill="#7a9a3f"/>
    <circle cx="510" cy="510" r="7" fill="#fff" opacity=".3"/><circle cx="576" cy="496" r="7" fill="#fff" opacity=".3"/>`,board:()=>`
    ${p(340,762,28)}
    <defs><clipPath id="bclip"><rect x="300" y="470" width="560" height="260" rx="34"/></clipPath></defs>
    ${o("rect",'x="300" y="492" width="560" height="260" rx="34"',!1,"url(#woodDark)")}
    ${o("rect",'x="840" y="562" width="110" height="110" rx="34"',!1,"url(#woodDark)")}
    ${o("rect",'x="840" y="540" width="110" height="110" rx="34"')}
    <circle cx="905" cy="595" r="20" fill="url(#bg)"/>
    ${o("rect",'x="300" y="470" width="560" height="260" rx="34"')}
    <g clip-path="url(#bclip)">${Array.from({length:10},(e,t)=>`<rect x="${300+t*56}" y="470" width="56" height="260" fill="#1a0f08" opacity="${t%2?.12:0}"/>`).join("")}</g>
    <rect x="300" y="470" width="560" height="40" rx="20" fill="url(#sheen)"/>`,spoons:()=>`
    ${p(330,768,26)}
    <g transform="rotate(-16 600 600)">
      ${o("rect",'x="330" y="520" width="380" height="26" rx="13"')}
      ${o("ellipse",'cx="760" cy="533" rx="80" ry="52"')}
      <ellipse cx="764" cy="533" rx="56" ry="34" fill="#1a0f08" opacity=".22"/>
      ${o("rect",'x="320" y="610" width="360" height="24" rx="12"')}
      ${o("rect",'x="670" y="584" width="150" height="76" rx="20"')}
      ${[700,730,760,790].map(e=>`<rect x="${e}" y="598" width="10" height="48" rx="4" fill="#1a0f08" opacity=".22"/>`).join("")}
      ${o("rect",'x="345" y="694" width="370" height="24" rx="12"')}
      ${o("path",'d="M705 682 L835 676 Q860 706 835 736 L705 730 Z"')}
    </g>`,box:()=>`
    ${p(280)}
    ${o("rect",'x="400" y="728" width="40" height="32" rx="6"',!0,"url(#woodDark)")}
    ${o("rect",'x="760" y="728" width="40" height="32" rx="6"',!0,"url(#woodDark)")}
    ${o("rect",'x="380" y="476" width="440" height="256" rx="10"')}
    ${m("rect",'x="380" y="476" width="440" height="20"',.22)}
    <g fill="none" stroke="#1a0f08" stroke-opacity=".3" stroke-width="5">
      <rect x="410" y="510" width="380" height="192" rx="8"/>
      <circle cx="600" cy="606" r="62"/><circle cx="600" cy="606" r="36"/>
      ${[0,60,120,180,240,300].map(e=>`<ellipse cx="600" cy="570" rx="12" ry="30" transform="rotate(${e} 600 606)"/>`).join("")}
      <path d="M440 540 q20 30 0 60 q-20 30 0 60 M760 540 q20 30 0 60 q-20 30 0 60"/>
    </g>
    ${o("rect",'x="364" y="402" width="472" height="78" rx="14"')}
    <rect x="364" y="402" width="472" height="22" rx="11" fill="url(#sheen)"/>
    <rect x="584" y="456" width="32" height="52" rx="6" fill="#c9a24a"/><circle cx="600" cy="490" r="6" fill="#7a5d1f"/>`,crate:()=>`
    ${p(330)}
    ${o("polygon",'points="340,420 860,420 820,378 380,378"',!1,"url(#woodDark)")}
    <polygon points="372,412 828,412 806,388 394,388" fill="#1a0f08" opacity=".35"/>
    <rect x="340" y="420" width="520" height="340" fill="#2c180d" opacity=".55"/>
    ${[420,536,652].map(e=>o("rect",`x="340" y="${e}" width="520" height="96" rx="4"`)).join("")}
    ${[420,536,652].map(e=>m("rect",`x="340" y="${e+88}" width="520" height="8"`,.2)).join("")}
    ${o("rect",'x="340" y="420" width="40" height="340"',!0,"url(#woodDark)")}
    ${o("rect",'x="820" y="420" width="40" height="340"',!0,"url(#woodDark)")}
    <rect x="540" y="452" width="120" height="30" rx="15" fill="#1a0f08" opacity=".55"/>`,cabinet:()=>`
    ${p(260)}
    ${o("rect",'x="400" y="170" width="400" height="572" rx="8"',!0)}
    <rect x="428" y="200" width="344" height="134" fill="#2c180d" opacity=".55"/>
    <rect x="428" y="352" width="344" height="134" fill="#2c180d" opacity=".55"/>
    ${[[440,230,26,"#c4a57a"],[470,244,22,"#7b8a6a"],[496,222,30,"#efe6d6"],[530,236,24,"#5d4a3a"],[690,256,60,"#d9c7a8"]].map(([e,t,i,r])=>`<rect x="${e}" y="${t}" width="${i}" height="${334-t}" rx="3" fill="${r}"/>`).join("")}
    <circle cx="520" cy="452" r="34" fill="#e8dccb"/><rect x="486" y="452" width="68" height="34" fill="#e8dccb"/>
    ${[600,628,654].map((e,t)=>`<rect x="${e}" y="${386+t*6}" width="24" height="${100-t*6}" rx="3" fill="${["#a7a08f","#8b5e3c","#c9b08a"][t]}"/>`).join("")}
    ${m("rect",'x="428" y="334" width="344" height="18"',.1)}${m("rect",'x="428" y="486" width="344" height="18"',.1)}
    ${o("rect",'x="428" y="512" width="168" height="206" rx="4"',!0)}${o("rect",'x="604" y="512" width="168" height="206" rx="4"',!0)}
    <rect x="444" y="528" width="136" height="174" rx="3" fill="none" stroke="#1a0f08" stroke-opacity=".25" stroke-width="4"/>
    <rect x="620" y="528" width="136" height="174" rx="3" fill="none" stroke="#1a0f08" stroke-opacity=".25" stroke-width="4"/>
    <circle cx="582" cy="614" r="8" fill="#c9a24a"/><circle cx="618" cy="614" r="8" fill="#c9a24a"/>
    ${o("rect",'x="390" y="160" width="420" height="22" rx="6"')}`},G=(e,t,i)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${e} ${t}" width="${e}" height="${t}">${i}</svg>`;function Q(e=1200,t=900,i=760){return`<rect width="${e}" height="${t}" fill="url(#bg)"/><rect y="${i}" width="${e}" height="${t-i}" fill="#1a0f08" opacity=".06"/>`}function I(e,t="teak",i="cream",r="main"){const n=v[t]||v.teak,l=S[i]||S.cream;let a=(W[e]||W.box)();return r==="detail"&&(a=`<g transform="translate(600 450) scale(1.9) translate(-600 -500)">${a}</g>`),r==="alt"&&(a=`<g transform="translate(1200 0) scale(-1 1)">${a}</g>`),G(1200,900,`${P(n,l)}${Q()}${a}`)}const V=(e,t,i,r)=>`<g transform="translate(${t-600*r} ${i-760*r}) scale(${r})">${W[e]()}</g>`;function T(e,{woodKey:t="walnut",backdrop:i="cream",width:r=1600,height:n=1e3,floorY:l=820}={}){const c=v[t]||v.walnut,a=S[i]||S.cream;return G(r,n,`${P(c,a)}${Q(r,n,l)}${e.map(d=>V(...d)).join("")}`)}const Y=e=>new Blob([e],{type:"image/svg+xml"}),$=[{key:"furniture",name:"Wooden Furniture",slug:"wooden-furniture",description:"Solid hardwood chairs, tables and stools built with traditional joinery for homes, cafés and hotels.",cover:[["table",800,860,1.05],["chair",330,860,.85],["stool",1270,860,.8]],wood:"sheesham",bg:"sand"},{key:"decor",name:"Wooden Home Decor",slug:"wooden-home-decor",description:"Wall clocks, floating shelves and accent pieces that bring natural warmth to any interior.",cover:[["clock",520,760,.95],["shelf",1120,880,.9]],wood:"walnut",bg:"stone"},{key:"kitchen",name:"Wooden Kitchen Products",slug:"wooden-kitchen-products",description:"Food-safe serving bowls, chopping boards and utensils finished with natural oils.",cover:[["board",640,860,1],["bowl",1080,860,.8],["spoons",820,990,.6]],wood:"acacia",bg:"cream"},{key:"handicrafts",name:"Wooden Handicrafts",slug:"wooden-handicrafts",description:"Hand-carved boxes, vases and keepsakes made by master artisans using age-old techniques.",cover:[["box",600,860,1],["vase",1100,860,.85]],wood:"rosewood",bg:"clay"},{key:"storage",name:"Wooden Storage",slug:"wooden-storage",description:"Crates, cabinets and organisers that combine sturdy construction with timeless good looks.",cover:[["cabinet",560,860,.95],["crate",1100,860,.75]],wood:"oak",bg:"sage"}],y=[{cat:"furniture",kind:"chair",wood:"sheesham",bg:"sand",sku:"WF-001",name:"Sheesham Slat-Back Dining Chair",woodType:"Sheesham (Indian Rosewood)",short:"A sturdy slat-back dining chair with a hand-rubbed honey finish.",description:`Crafted from kiln-dried solid sheesham, this dining chair pairs four vertical back slats with a contoured seat for all-day comfort. Mortise-and-tenon joints and a lower stretcher rail give it exceptional rigidity, making it ideal for both homes and busy restaurants.

Each chair is hand-sanded through five grits and sealed with a durable melamine lacquer that resists spills and scratches.`,dims:["45 cm","50 cm","92 cm"],weight:"7.5 kg",finish:"Honey melamine lacquer",colours:["Honey","Walnut","Natural"],price:6800,moq:10,customisable:!0,featured:!0},{cat:"furniture",kind:"table",wood:"mango",bg:"stone",sku:"WF-002",name:"Mango Wood Coffee Table",woodType:"Mango Wood",short:"Low-profile coffee table with tapered legs and a lower display shelf.",description:`A generous mango wood top with a softly bevelled edge sits on four tapered legs joined by a lower shelf for books and baskets. Mango wood is a sustainable hardwood harvested from fruit-bearing trees at the end of their productive life.

Available in custom sizes and finishes for hospitality projects.`,dims:["120 cm","60 cm","45 cm"],weight:"22 kg",finish:"Natural matte PU",colours:["Natural","Smoked Grey","Dark Walnut"],price:18500,moq:5,customisable:!0,featured:!0},{cat:"furniture",kind:"stool",wood:"teak",bg:"cream",sku:"WF-003",name:"Teak Round Bar Stool",woodType:"Teak",short:"Counter-height stool with splayed legs and a footrest ring.",description:"Turned from premium teak, this bar stool features a thick round seat, three splayed legs for stability and a footrest rail. Teak’s natural oils make it resistant to moisture — perfect for kitchens and café counters.",dims:["38 cm","38 cm","66 cm"],weight:"5.2 kg",finish:"Teak oil",colours:["Natural Teak"],price:4200,moq:12,customisable:!1,featured:!1},{cat:"decor",kind:"clock",wood:"walnut",bg:"stone",sku:"WHD-001",name:"Walnut Minimal Wall Clock",woodType:"Black Walnut",short:"A 40 cm statement wall clock with a silent sweep movement.",description:"A solid walnut ring frames a cream dial with bold hour markers and hand-finished hands. Fitted with a silent, non-ticking quartz movement, it is as calm as it is beautiful.",dims:["40 cm","4 cm","40 cm"],weight:"1.4 kg",finish:"Clear satin lacquer",colours:["Walnut / Cream","Walnut / Black"],price:2450,moq:25,customisable:!0,featured:!0},{cat:"decor",kind:"shelf",wood:"oak",bg:"sage",sku:"WHD-002",name:"Oak Floating Wall Shelf Set",woodType:"White Oak",short:"Set of two floating shelves with concealed steel brackets.",description:"Clean-lined oak shelves that appear to float on the wall. Each shelf conceals a heavy-duty steel bracket that supports up to 15 kg. Supplied as a pair with all fixings.",dims:["80 cm","20 cm","4 cm"],weight:"4.8 kg (pair)",finish:"Hardwax oil",colours:["Natural Oak","Whitewash"],price:3600,moq:20,customisable:!0,featured:!1},{cat:"kitchen",kind:"bowl",wood:"acacia",bg:"cream",sku:"WKP-001",name:"Acacia Wood Salad Bowl",woodType:"Acacia",short:"Hand-turned serving bowl finished with food-safe mineral oil.",description:`Turned from a single block of acacia, this generous bowl shows off rich contrasting grain. Finished with food-grade mineral oil and beeswax, it is perfect for salads, fruit and bread.

Hand wash only. Re-oil occasionally to maintain its lustre.`,dims:["30 cm","30 cm","12 cm"],weight:"1.1 kg",finish:"Food-safe mineral oil",colours:["Natural Acacia"],price:1650,moq:50,customisable:!1,featured:!0},{cat:"kitchen",kind:"board",wood:"teak",bg:"sand",sku:"WKP-002",name:"Teak End-Grain Chopping Board",woodType:"Teak",short:"Knife-friendly end-grain board with an integrated handle.",description:"Laminated from end-grain teak blocks, this chopping board is gentle on knife edges and naturally self-healing. A carved handle makes it double as a serving board.",dims:["45 cm","30 cm","3.5 cm"],weight:"2.6 kg",finish:"Food-safe board oil",colours:["Natural Teak"],price:2200,moq:30,customisable:!0,featured:!1},{cat:"kitchen",kind:"spoons",wood:"pine",bg:"sage",sku:"WKP-003",name:"Neem Wood Utensil Set (3 pcs)",woodType:"Neem",short:"Spoon, slotted spatula and turner — naturally antibacterial.",description:"A three-piece cooking set carved from neem wood, prized for its natural antibacterial properties. Safe for non-stick cookware and heat resistant.",dims:["30 cm","6 cm","1 cm"],weight:"0.25 kg",finish:"Unfinished / raw",colours:["Natural"],price:650,moq:100,customisable:!0,featured:!1},{cat:"handicrafts",kind:"box",wood:"rosewood",bg:"clay",sku:"WH-001",name:"Hand-Carved Rosewood Jewellery Box",woodType:"Rosewood",short:"Intricately carved keepsake box with a velvet-lined interior.",description:"Carved by master artisans in Saharanpur, this jewellery box features a traditional floral rosette, a hinged lid with brass clasp and a soft velvet lining. A treasured gift for any occasion.",dims:["25 cm","15 cm","10 cm"],weight:"0.9 kg",finish:"Hand-polished shellac",colours:["Rosewood","Ebony"],price:1950,moq:25,customisable:!0,featured:!0},{cat:"handicrafts",kind:"vase",wood:"mango",bg:"stone",sku:"WH-002",name:"Carved Mango Wood Vase",woodType:"Mango Wood",short:"Sculptural vase with hand-carved bands and dot detailing.",description:"A sculptural accent piece turned on the lathe and finished with hand-carved bands. Suitable for dried flowers or as a standalone décor object.",dims:["18 cm","18 cm","40 cm"],weight:"1.6 kg",finish:"Wax polish",colours:["Natural","Charcoal"],price:1450,moq:30,customisable:!1,featured:!1},{cat:"storage",kind:"crate",wood:"pine",bg:"sand",sku:"WS-001",name:"Pine Slatted Storage Crate",woodType:"Pine",short:"Stackable crate with cut-out handles for pantry or shelf storage.",description:"A rustic, stackable crate built from planed pine slats with reinforced corner posts and cut-out carrying handles. Great for retail display, pantry storage or toy organisation.",dims:["50 cm","35 cm","30 cm"],weight:"3.2 kg",finish:"Light stain",colours:["Natural","Whitewash","Antique"],price:null,moq:50,customisable:!0,featured:!1},{cat:"storage",kind:"cabinet",wood:"oak",bg:"stone",sku:"WS-002",name:"Oak Two-Door Bookcase Cabinet",woodType:"Oak",short:"Open bookshelves above, closed cabinet storage below.",description:"A versatile oak bookcase with two adjustable open shelves and a two-door cabinet below. Solid oak frame with veneered panels, finished in a durable satin lacquer.",dims:["90 cm","40 cm","180 cm"],weight:"48 kg",finish:"Satin PU lacquer",colours:["Natural Oak","Walnut"],price:32e3,moq:2,customisable:!0,featured:!0}],C=e=>Math.round(e/10)*10;function _(e){return e.price===null?[]:[{minQty:e.moq*5,price:C(e.price*.93)},{minQty:e.moq*10,price:C(e.price*.86)}]}const Z={"WF-002":{mode:"custom",charge:900,chargeType:"piece",note:"Ships fully assembled in a wooden crate."},"WS-002":{mode:"quote",note:"Large item — transport is arranged per order."},"WKP-003":{mode:"free",note:"Free shipping on all utensil sets."}},R=e=>({mode:"standard",charge:null,chargeType:"order",note:"",...Z[e]||{}}),J={amazon:e=>`https://www.amazon.in/s?k=${encodeURIComponent(e)}`,flipkart:e=>`https://www.flipkart.com/search?q=${encodeURIComponent(e)}`,pepperfry:e=>`https://www.pepperfry.com/site_product/search?q=${encodeURIComponent(e)}`,meesho:e=>`https://www.meesho.com/search?q=${encodeURIComponent(e)}`},X={"WF-001":[["amazon",8499,11999],["flipkart",7999,11999],["pepperfry",8999,null]],"WHD-001":[["amazon",2999,4499],["flipkart",3199,4499]],"WKP-001":[["amazon",1899,2499],["meesho",1749,null],["flipkart",1949,2499]],"WH-001":[["amazon",2499,3999]]};function H(e){const t=new Date().toISOString().slice(0,10);return(X[e.sku]||[]).map(([i,r,n],l)=>({id:`mkt-${e.sku}-${l}`,platform:i,customName:"",price:r,mrp:n,url:J[i](e.name),updatedAt:t}))}const ee={cream:"sand",sand:"stone",stone:"cream",sage:"stone",clay:"cream"},k=(e,t)=>E(Y(e),t);async function x(e,t){try{const i=await fetch(`/nova-art-gallery/sample-photos/${e}`),r=i.headers.get("content-type")||"";if(i.ok&&r.startsWith("image/")){const n=await z(await i.blob(),t,{fill:!0});return await E(n,e)}}catch{}return null}async function O(e,t,i){return await x(e,t)||k(i,e.replace(/\.jpg$/,".svg"))}async function oe(){F(),await K();const e=Date.now(),t=await k(T([["chair",520,830,.9],["table",960,830,1],["vase",860,520,.38],["bowl",1080,520,.3],["stool",1400,830,.75]],{woodKey:"walnut",backdrop:"dusk",width:1800,height:1e3}),"hero.svg"),i=await O("about.jpg",w.about,T([["cabinet",520,860,.95],["crate",1030,860,.7],["box",1030,600,.45]],{woodKey:"teak",backdrop:"sand",width:1400,height:1e3,floorY:860})),r={},n=[];for(let c=0;c<$.length;c++){const a=$[c],d=await O(`cat-${a.key}.jpg`,w.category,T(a.cover,{woodKey:a.wood,backdrop:a.bg,width:1600,height:1100,floorY:860})),s=q("cat");r[a.key]=s,n.push({id:s,name:a.name,slug:a.slug,description:a.description,imageId:d,displayOrder:c+1,status:"active",createdAt:new Date(e-($.length-c)*864e5*10).toISOString()})}await f.putMany(u.categories,n);const l=[];for(let c=0;c<y.length;c++){const a=y[c];let d=[];for(let h=1;h<=3;h++){const g=await x(`${a.sku}-${h}.jpg`,w.product);g&&d.push(g)}d.length||(d=[await k(I(a.kind,a.wood,a.bg,"main"),`${a.sku}-1.svg`),await k(I(a.kind,a.wood,ee[a.bg]||"cream","alt"),`${a.sku}-2.svg`),await k(I(a.kind,a.wood,a.bg,"detail"),`${a.sku}-3.svg`)]);const s=new Date(e-(y.length-c)*864e5*2).toISOString();l.push({id:q("prd"),name:a.name,sku:a.sku,categoryId:r[a.cat],shortDescription:a.short,description:a.description,images:d,primaryImageId:d[0],woodType:a.woodType,dimensions:{length:a.dims[0],width:a.dims[1],height:a.dims[2]},weight:a.weight,finish:a.finish,colours:a.colours,price:a.price,moq:a.moq,customisable:a.customisable,featured:a.featured,status:"published",priceTiers:_(a),delivery:R(a.sku),marketplaces:H(a),createdAt:s,updatedAt:s})}await f.putMany(u.products,l),j({...N,heroImageId:t,aboutImageId:i}),B(),localStorage.setItem(M,"1"),localStorage.setItem(D,"1"),localStorage.setItem(A,"1")}const M="wc_sample_photos_v1";async function ie(){var d;if(localStorage.getItem(M)==="1")return!1;const[e,t,i]=await Promise.all([f.getAll(u.images),f.getAll(u.products),f.getAll(u.categories)]),r=Object.fromEntries(e.map(s=>[s.id,s.name||""])),n=s=>/\.svg$/i.test(r[s]||""),l=[];let c=!1;for(const s of t){if(!y.some(g=>g.sku===s.sku)||!((d=s.images)!=null&&d.length)||!s.images.every(n))continue;const h=[];for(let g=1;g<=3;g++){const b=await x(`${s.sku}-${g}.jpg`,w.product);b&&h.push(b)}h.length&&(l.push(...s.images),await f.put(u.products,{...s,images:h,primaryImageId:h[0]}),c=!0)}for(const s of i){const h=$.find(b=>b.slug===s.slug);if(!h||s.imageId&&!n(s.imageId))continue;const g=await x(`cat-${h.key}.jpg`,w.category);g&&(s.imageId&&l.push(s.imageId),await f.put(u.categories,{...s,imageId:g}),c=!0)}const a=U();if(!a.aboutImageId||n(a.aboutImageId)){const s=await x("about.jpg",w.about);s&&(a.aboutImageId&&l.push(a.aboutImageId),j({...a,aboutImageId:s}),c=!0)}return await L(l),localStorage.setItem(M,"1"),c}const D="wc_demo_pricing_v1";async function re(){if(localStorage.getItem(D)==="1")return;const e=await f.getAll(u.products);for(const t of e){const i=y.find(r=>r.sku===t.sku);!i||Array.isArray(t.priceTiers)&&t.priceTiers.length||t.delivery||t.price!==i.price||t.moq!==i.moq||await f.put(u.products,{...t,priceTiers:_(i),delivery:R(i.sku)})}localStorage.setItem(D,"1")}const A="wc_demo_marketplaces_v1";async function se(){if(localStorage.getItem(A)==="1")return;const e=await f.getAll(u.products);for(const t of e){const i=y.find(n=>n.sku===t.sku);if(!i||Array.isArray(t.marketplaces)&&t.marketplaces.length)continue;const r=H(i);r.length&&await f.put(u.products,{...t,marketplaces:r})}localStorage.setItem(A,"1")}export{oe as seedDemoData,se as upgradeDemoMarketplaces,re as upgradeDemoPricing,ie as upgradeSamplePhotos};
