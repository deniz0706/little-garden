// Pure spatial queries. Locations affect observations and visits only.
const GardenLife = (() => {
  const habitats = {sun:"güneş", shade:"ağaç gölgesi", bank:"gölet kıyısı"};
  const profiles = [
    ["Kadeh biçimli pembe taç", "sun", 1],
    ["Altın göbekli beyaz yıldız", "sun", 0],
    ["Uzun mor başaklar", "sun", 3],
    ["Kat kat pembe sarmal", "shade", 2],
    ["İri, kabarık çanak", "shade", 5],
    ["Mavi çiçek kümesi", "bank", 4]
  ].map(([shape, habitat, partner]) => ({shape, habitat, partner}));
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const nearby=(a,b)=>distance(a,b)<=2.25;
  function habitat(x,y) {
    if (x<=6 && y<=10 && y>=8) return "bank";
    if (x>=8 || (x<=5 && y>=11)) return "shade";
    return "sun";
  }
  function paired(plots,x,y,type) {
    return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].some(([a,b])=>{
      const other=plots[a+","+b];
      return other?.planted && other.type===profiles[type].partner;
    });
  }
  function arrangement(plots,x,y,flowers) {
    const type=plots[x+","+y].type, profile=profiles[type];
    const note=habitat(x,y)===profile.habitat ? "Sevdiği köşe" : "Burada da yetişir";
    return habitats[habitat(x,y)]+" · "+note+
      (paired(plots,x,y,type)?" · "+flowers[profile.partner].name+" ile uyumlu":"");
  }
  function pollinator(plots) {
    const entries=Object.entries(plots).filter(([,p])=>p.planted);
    for(const [key,plant] of entries) {
      const [x,y]=key.split(",").map(Number);
      if(paired(plots,x,y,plant.type))return [x,y];
    }
    return entries.length?entries[0][0].split(",").map(Number):[6,9];
  }
  function cozySeat(items) {
    return items.find(seat=>seat.type===1&&items.some(other=>
      (other.type===0||other.type===2)&&nearby(seat,other)));
  }
  function projects({decorations,plots,discoveredFlowers}) {
    const places=[];
    if(cozySeat(decorations))places.push("Sessiz köşe · Bankın çevresi dinlenmek için hazır.");
    const entrance=decorations.filter(d=>distance(d,{x:9,y:7})<=3.3||distance(d,{x:6,y:8})<3);
    if(entrance.some(d=>[0,2,3].includes(d.type)&&entrance.some(o=>o!==d&&nearby(d,o)&&o.type!==d.type)))
      places.push("Ev yolu · Verandanın çevresinde bir karşılama köşesi oluştu.");
    const water=decorations.filter(d=>d.x>=1&&d.x<=6&&d.y>=4&&d.y<=10);
    if(water.some(d=>[0,1,2,3].includes(d.type)&&(water.some(o=>o!==d&&nearby(d,o))||
      Object.entries(plots).some(([key,p])=>{const [x,y]=key.split(",").map(Number);
        return p.planted&&habitat(x,y)==="bank"&&nearby(d,{x,y});
      }))))
      places.push("Gölet kıyısı · Su kenarında küçük bir durak var.");
    if(new Set(discoveredFlowers).size===6){
      const meadow=[6,7,8].filter(x=>plots[x+",3"]?.planted);
      if(meadow.length>=2||meadow.some(x=>decorations.some(d=>nearby({x,y:3},d))))
        places.push("Çayır · Çiçekler kapının ötesine uzanıyor.");
    }
    return places;
  }
  return {projects, profiles, habitats, habitat, paired, arrangement, pollinator, cozySeat};
})();
