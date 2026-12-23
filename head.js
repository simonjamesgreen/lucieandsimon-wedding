/* Runs before the page draws: remembers which invitation this guest has, and lets us preview another date.
   ?evening=1 shows the evening-guest version, ?day=1 goes back, ?now=2027-06-26T14:10:00%2B01:00 previews a moment. */
(function(){
  var d = document.documentElement, q = new URLSearchParams(location.search);
  d.classList.add('js');
  try {
    if (q.get('evening') === '1') localStorage.setItem('ls_rsvp_evening', '1');
    if (q.get('day') === '1') localStorage.removeItem('ls_rsvp_evening');
    window.LS_EVE = localStorage.getItem('ls_rsvp_evening') === '1';
  } catch(e) { window.LS_EVE = q.get('evening') === '1'; }
  if (window.LS_EVE) d.classList.add('eve-guest');
  var off = 0, n = q.get('now');
  if (n) { var t = new Date(n.replace(' ', '+')); if (!isNaN(t)) off = t - new Date(); }
  window.LS_NOW = function(){ return new Date(Date.now() + off); };
  window.LS_SCHEDULE = [
    ['2027-06-26T12:00:00+01:00', 'The ceremony', 'church'],
    ['2027-06-26T13:00:00+01:00', 'Photographs at the church', 'church'],
    ['2027-06-26T13:30:00+01:00', 'Doors open at Manor House', 'manor'],
    ['2027-06-26T14:00:00+01:00', 'Drinks reception', 'manor'],
    ['2027-06-26T15:30:00+01:00', 'Please take your seats', 'manor'],
    ['2027-06-26T15:45:00+01:00', 'Mr & Mrs, announced', 'manor'],
    ['2027-06-26T18:00:00+01:00', 'Speeches', 'manor'],
    ['2027-06-26T18:30:00+01:00', 'A short interval', 'manor'],
    ['2027-06-26T19:30:00+01:00', 'The evening begins', 'manor'],
    ['2027-06-26T20:00:00+01:00', 'Cake cutting & first dance', 'manor'],
    ['2027-06-26T20:45:00+01:00', 'The band: first set', 'manor'],
    ['2027-06-26T21:30:00+01:00', 'Evening food', 'manor'],
    ['2027-06-26T22:15:00+01:00', 'The band: second set, then the DJ', 'manor'],
    ['2027-06-27T00:00:00+01:00', 'Last orders at the bar', 'manor'],
    ['2027-06-27T00:30:00+01:00', 'The bar has closed', 'manor'],
    ['2027-06-27T01:00:00+01:00', 'Carriages', 'manor']
  ].filter(function(s){ return !window.LS_EVE || new Date(s[0]) >= new Date('2027-06-26T19:30:00+01:00'); });
})();
