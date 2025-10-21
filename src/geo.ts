export function distanceM(a:[number,number], b:[number,number]) {
  const toRad = (d:number)=> d*Math.PI/180, R = 6371000;
  const dLat = toRad(b[0]-a[0]), dLon = toRad(b[1]-a[1]);
  const lat1 = toRad(a[0]), lat2 = toRad(b[0]);
  const s = Math.sin, c = Math.cos;
  const h = s(dLat/2)**2 + c(lat1)*c(lat2)*s(dLon/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));
}
export function pointInPolygon(p:[number,number], poly:[number,number][]) {
  let x=p[1], y=p[0], inside=false;
  for (let i=0, j=poly.length-1; i<poly.length; j=i++) {
    const xi=poly[i][1], yi=poly[i][0], xj=poly[j][1], yj=poly[j][0];
    const intersect = ((yi>y)!==(yj>y)) && (x < (xj-xi)*(y-yi)/(yj-yi)+xi);
    if (intersect) inside=!inside;
  }
  return inside;
}

export function bearingDeg(from:[number,number], to:[number,number]) {
  const toRad = (d:number)=> d*Math.PI/180, toDeg=(r:number)=> r*180/Math.PI;
  const [lat1, lon1] = [toRad(from[0]), toRad(from[1])];
  const [lat2, lon2] = [toRad(to[0]), toRad(to[1])];
  const y = Math.sin(lon2 - lon1) * Math.cos(lat2);
  const x = Math.cos(lat1)*Math.cos(lat2)*Math.cos(lon2 - lon1) - Math.sin(lat1)*Math.sin(lat2);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}
export function cardinal(deg:number) {
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg/45) % 8];
}



