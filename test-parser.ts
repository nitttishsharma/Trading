import { parseZerodhaCSV } from './lib/csv-parser';

const screenshotCSV = `Time,Type,Instrument,Product,Qty.,Avg. price,Status
06-02-2026 15:02,BUY,KARURVYSYA,CNC,15/15,319.2,COMPLETE
06-02-2026 15:01,SELL,JUBLFOOD,CNC,05-May,543.55,COMPLETE
06-02-2026 14:57,BUY,JUBLFOOD,CNC,15/15,543.6,COMPLETE`;

const result = parseZerodhaCSV(screenshotCSV);
console.log('Result:', JSON.stringify(result, null, 2));
