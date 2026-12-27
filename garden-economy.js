// Transactions never depend on UI, wall time or persistence.
const GardenEconomy = (() => {
  function income(flower) {
    return flower.cost + (flower.hours >= 18 ? 3 : 2);
  }
  function productive(garden) {
    return garden.seedInventory.some(n => n > 0) ||
      Object.values(garden.plots).some(plot => plot?.planted);
  }
  function affordable(garden, cost, reserve = 0) {
    return Number.isInteger(cost) && cost > 0 && garden.leaves >= cost &&
      (garden.leaves - cost >= reserve || productive(garden));
  }
  function buy(garden, stock, type, cost, reserve = 0) {
    if (!(stock[type] >= 0 && stock[type] < 9999) || !affordable(garden,cost,reserve)) return false;
    garden.leaves -= cost;
    stock[type]++;
    return true;
  }
  function stranded(garden, cheapest) {
    return garden.leaves < cheapest && !productive(garden);
  }
  function recover(garden, cheapest) {
    if (!stranded(garden,cheapest)) return false;
    garden.seedInventory[0] = 1;
    garden.selectedSeed = 0;
    return true;
  }
  return {income, affordable, buy, stranded, recover};
})();
