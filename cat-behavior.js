// Timed rests and preferences. No dependency on drawing, input or storage.
const CatBehavior = (() => {
  function resting(cat,now,hour,random){
    if(!cat.nextMoodAt)cat.nextMoodAt=now+18000+random()*22000;
    if(cat.moodUntil&&now>=cat.moodUntil){
      if(cat.mood==="sleep"){
        cat.mood="stretch";
        cat.moodUntil=now+1600;
        cat.moving=false;
        return true;
      }
      cat.mood="idle";
      cat.moodUntil=0;
    }
    if(["sit","sleep","drink","stretch","meow"].includes(cat.mood)||
       (cat.mood==="leap"&&cat.heartUntil>now)){
      cat.moving=false;
      return true;
    }
    if(cat.moving||now<cat.nextMoodAt)return false;
    const sleepy=hour>=21||hour<6;
    cat.mood=random()<(sleepy?.68:.28)?"sleep":"sit";
    cat.moodUntil=now+(cat.mood==="sleep"?14000+random()*16000:6500+random()*9000);
    cat.nextMoodAt=cat.moodUntil+9000+random()*18000;
    return true;
  }
  function favoriteBed(planted,items,random){
    // Pots displaying a matching flower make that species easier to notice.
    const display=items.filter(item=>item.type===0&&Number.isInteger(item.bloom));
    const matching=display.length?planted.filter(([,p])=>display.some(d=>d.bloom===p.type)):[];
    const beds=matching.length&&random()<.55?matching:planted;
    return beds[Math.floor(random()*beds.length)][0];
  }
  function chooseSeat(items,hour,ordinary){
    if(hour>=17||hour<5){
      const lit=items.find(seat=>seat.type===1&&items.some(lamp=>
        lamp.type===2&&lamp.lit&&Math.hypot(lamp.x-seat.x,lamp.y-seat.y)<=2.25));
      if(lit)return lit;
    }
    return ordinary;
  }
  return {resting,favoriteBed,chooseSeat};
})();
