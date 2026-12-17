function calculateBingeTime(input) {
  const episodes = input.episodes;
  const episodeLength = input.episodeLength;
  const hoursPerDay = input.hoursPerDay;
  const startDate = input.startDate;

  const totalMinute = episodes * episodeLength;

  const hours = Math.floor(totalMinute / 60);
  const minutes = totalMinute % 60;
  const totalTime = hours + ":" + String(minutes).padStart(2, "0");

  const minutesPerDay = hoursPerDay * 60;

  const daysNeeded = Math.ceil(totalMinute / minutesPerDay);

  const finishDate = addDays(startDate, daysNeeded - 1);

  const category = getCategory(daysNeeded);

  return {
    totalMinute: totalMinute,
    totalTime: totalTime,
    daysNeeded: daysNeeded,
    finishDate: finishDate,
    category: category,
  };
}

function getCategory(daysNeeded) {
  if (daysNeeded <= 2) {
    return "weekend";
  }
  if (daysNeeded <= 7) {
    return "week";
  }
  return "long run";
}

function addDays(dateString, days) {
  const date = new Date(dateString + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

module.exports = { calculateBingeTime, getCategory, addDays };
