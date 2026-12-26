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
  function projects({decorations}) {
    const places=[];
    if(cozySeat(decorations))places.push("Sessiz köşe · Bankın çevresi dinlenmek için hazır.");
    return places;
  }
  return {projects, profiles, habitats, habitat, paired, arrangement, pollinator, cozySeat};
})();
