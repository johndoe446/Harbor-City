const {run}=require('../server/headless.cjs')();
run(`{
 obstacleGrid.clear();obstacles.length=0;
 obstacles.push({x:4,z:0,w:.04,d:3,h:2});buildObstacleIndex();
 const spark={kind:'spark',x:1,z:0,y:1,dx:100,dz:0,dy:0,age:0};
 fx9=[spark];stepFX9(.05);
 assert(spark.x<4&&spark.dx<0,'thin wall');
 Object.assign(spark,{x:1,y:.13,dy:-5,dx:1});stepFX9(.02);
 assert(spark.y>=.09&&spark.dy>0,'rebound');
 const high={...spark,y:3,x:1,dx:100};fx9=[high];stepFX9(.05);assert(high.x>4,'clear overhead');
 const spray={...spark,kind:'spray',x:1,y:.14,dy:-8};fx9=[spray];stepFX9(.03);assert(!fx9.length);
 const glass={x:1,y:1,z:0,vx:100,vy:0,vz:0,radius:.04,age:0,spin:1,a:0};shards27.push(glass);debris27(.05);
 assert(glass.vx<0&&glass.x<4);
 assert.equal(rainSurface27(4,0),2);
 prefs26.weather=1;p.x=4;p.z=0;rainDrops=[{x:0,z:0,y:1}];vertices=[];showers26(()=>true);assert.equal(vertices.length,0);rainDrops[0].y=3;showers26(()=>true);assert.equal(vertices.length,27);
 emit9(p,'dust',200);assert(fx9.length===100);
 for(let i=0;i<65;i++)stepFX9(.02);
 assert(!fx9.length);
 console.log('PASS swept spark, glass, ground, clearance, roof, splash and lifetime limits')
}`)
