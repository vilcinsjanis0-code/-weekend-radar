export const trips = [
  {id:'gdansk',name:'Gdańsk',country:'Poland',vibe:'city',tag:'Easy city escape',duration:'2–3 days',desc:'Amber streets, Baltic waterfront and excellent value.',why:'A compact old town, waterfront walks and relaxed cafés make Gdańsk an easy first escape. Best for a low-friction weekend with plenty to see on foot.',img:'https://images.unsplash.com/photo-1519197924294-4ba991a11128?auto=format&fit=crop&w=900&q=85',stay:'https://www.booking.com/searchresults.html?ss=Gdansk%2C%20Poland',things:'https://www.getyourguide.com/s/?q=Gdansk',routes:{Riga:[150,250,0],Vilnius:[150,260,2]}},
  {id:'vilnius',name:'Vilnius',country:'Lithuania',vibe:'food',tag:'Food & old town',duration:'2 days',desc:'Baroque lanes, cosy wine bars and a creative food scene.',why:'A beautiful, walkable old town with a growing independent food scene. Great when you want a change of scene without a big travel budget.',img:'https://images.unsplash.com/photo-1565022536102-f7645c84354a?auto=format&fit=crop&w=900&q=85',stay:'https://www.booking.com/searchresults.html?ss=Vilnius%2C%20Lithuania',things:'https://www.getyourguide.com/s/?q=Vilnius',routes:{Riga:[130,220,0],Tallinn:[150,240,1]}},
  {id:'helsinki',name:'Helsinki',country:'Finland',vibe:'city',tag:'Design & sauna',duration:'2–3 days',desc:'Nordic design, sea air, saunas and great coffee.',why:'A clean, design-led city break with waterfront districts, public saunas and strong café culture. A good fit for a calm reset.',img:'https://images.unsplash.com/photo-1555993539-1732b0258235?auto=format&fit=crop&w=900&q=85',stay:'https://www.booking.com/searchresults.html?ss=Helsinki%2C%20Finland',things:'https://www.getyourguide.com/s/?q=Helsinki',routes:{Riga:[250,380,2],Tallinn:[145,260,0],Vilnius:[290,420,4]}},
  {id:'copenhagen',name:'Copenhagen',country:'Denmark',vibe:'food',tag:'Foodie favourite',duration:'2–3 days',desc:'Bakeries, waterfront neighbourhoods and modern Nordic food.',why:'For people who travel to eat, walk and explore neighbourhoods. More expensive than the Baltics, but rewarding for a special weekend.',img:'https://images.unsplash.com/photo-1513622470522-26c3c8a854bc?auto=format&fit=crop&w=900&q=85',stay:'https://www.booking.com/searchresults.html?ss=Copenhagen%2C%20Denmark',things:'https://www.getyourguide.com/s/?q=Copenhagen',routes:{Riga:[350,550,7],Tallinn:[390,590,6],Vilnius:[340,540,7]}},
  {id:'split',name:'Split',country:'Croatia',vibe:'sun',tag:'Sun & Adriatic',duration:'3–4 days',desc:'Stone streets, clear water and long seaside evenings.',why:'An Adriatic reset with a historic centre, swimming spots and island-trip potential. Better for a longer weekend and shoulder season.',img:'https://images.unsplash.com/photo-1555990793-da11153b2473?auto=format&fit=crop&w=900&q=85',stay:'https://www.booking.com/searchresults.html?ss=Split%2C%20Croatia',things:'https://www.getyourguide.com/s/?q=Split%20Croatia',routes:{Riga:[430,700,4],Tallinn:[620,800,7],Vilnius:[510,730,7]},months:[5,6,7,8,9,10]},
  {id:'tatra',name:'High Tatras',country:'Slovakia',vibe:'nature',tag:'Mountain reset',duration:'3 days',desc:'Mountain air, scenic trails and slow evenings in the foothills.',why:'A nature-first weekend for walking, mountain views and switching off. Plan transport carefully; it is not as simple as a direct city break.',img:'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85',stay:'https://www.booking.com/searchresults.html?ss=High%20Tatras%2C%20Slovakia',things:'https://www.getyourguide.com/s/?q=High%20Tatras',routes:{Riga:[300,500,4],Tallinn:[390,590,7],Vilnius:[280,460,3]},months:[6,7,8,9,10]}
];

function searchWeekends(when, today) {
  const days = (5 - today.getDay() + 7) % 7;
  const weekend = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days, 12);
  if (when === 'soon') return [{month: weekend.getMonth() + 1, days}];

  const weekends = [];
  for (let lead = days; weekend.getMonth() === today.getMonth(); lead += 7) {
    weekends.push({month: weekend.getMonth() + 1, days: lead});
    weekend.setDate(weekend.getDate() + 7);
  }
  return weekends;
}

export function findTrips({origin, budget, when, vibe}, today = new Date()) {
  const weekends = when === 'flex' ? null : searchWeekends(when, today);
  return trips.filter(trip => {
    if (!Object.hasOwn(trip.routes, origin) || (vibe !== 'any' && trip.vibe !== vibe)) return false;
    const [, max, leadDays = 0] = trip.routes[origin];
    return max <= budget && (!weekends || weekends.some(({month, days}) =>
      days >= leadDays && (!trip.months || trip.months.includes(month))));
  });
}
