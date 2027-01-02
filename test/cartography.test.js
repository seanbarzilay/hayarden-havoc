import test from "node:test";
import assert from "node:assert/strict";
import {streetNames} from "../src/cartography.js";

function draw(roads,labels=[],markers=[]) {
  const placed=[];
  let x,y,angle;
  const ctx={
    measureText:name=>({width:name.length*7}),
    strokeText(){},save(){},restore(){},
    translate(a,b){x=a;y=b;},rotate(a){angle=a;},
    fillText(name){placed.push({x,y,angle,name});}
  };
  streetNames(ctx,roads.map(([name,...points])=>({name,points,left:0,top:0,right:500,bottom:320})),
    u=>u,v=>v,500,320,labels,markers,13);
  return placed;
}

test("zoom labels fit the visible road, stay upright and do not repeat on a divided street",()=>{
  const result=draw([
    ["HaYarden",[119,-500],[119,900]],["HaYarden",[131,0],[131,320]],
    ["HaEm",[950,60],[210,60]],["Kinneret",[6,240],[16,240]],
    ["Arnon",[50,420],[450,420]]
  ]);
  assert.equal(result.length,2);
  assert.equal(result[0].name,"HaYarden");
  assert.ok(Math.abs(result[0].y-160)<1e-8);
  assert.equal(result[0].angle,-Math.PI/2);
  assert.equal(result[1].x,355);
  assert.equal(Math.abs(result[1].angle),0);
});
test("street labels give destinations and pins priority, including at the edge",()=>{
  const road=["HaYarden",[0,150],[460,150]];
  const labels=[[230,155,70]], pins=[[115,150,13]];
  assert.equal(draw([road],labels,pins)[0].x,345);
  assert.equal(draw([road],labels,[...pins,[345,150,13]]).length,0);
  assert.equal(draw([["HaEm",[0,5],[460,5]]]).length,0);
});
