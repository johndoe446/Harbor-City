#!/bin/bash
set -eu
out=${1:?Pass an empty destination directory}
mkdir -p "$out"
shot(){ node tests/frame26.cjs "$out/$1" "$2" && python3 tools/replay26.py "$out/$1"; }
shot crest "let lot=tide17.parcels.find(q=>q.shop&&q.seed%7===0&&q.core);Object.assign(p,coords18(lot,0,lot.depth18*.63-2.15));day=12;camYaw=lot.axis?-lot.side*PI/2:lot.side>0?PI:0;cameraMode='FIRST';camPitch=.74;prefs26.fov=48;"
shot wreck "let car27=spawnCar(23,5,.92,'#b74533','sedan');p.x=23;p.z=1.5;day=16;camYaw=0;cameraMode='FIRST';damage22(car27,3,34);damage22(car27,1,34);for(let i=0;i<15;i++)stepDamage22(1/60);"
shot fall "let walker=people[0];Object.assign(walker,{x:23,z:4,a:1.1,stumble:3});p.x=23;p.z=1;day=15;camYaw=0;cameraMode='FIRST';camPitch=.44;fall9(walker,1.5,14);for(let j=0;j<29;j++)tickFalls9(1/60);"
shot cockpit "let ride27=spawnCar(23,5,1.45,'#bb4326','sedan');p.car=ride27;p.x=23;p.z=5;day=15;camYaw=1.45;cameraMode='FIRST';ride27.steer=.36;ride27.speed=22;ride27.rpm13=4150;ride27.gear13=3;"
shot avenue "camYaw=1.45;day=14;p.x=23;p.z=6;"
shot car "let sedan26=spawnCar(23,5,.92,'#b74533','sedan');p.x=23;p.z=1.5;day=16;camYaw=0;cameraMode='FIRST';"
shot hero "day=16;camYaw=3.14;camPitch=.015;p.a=0;modalMode='photo';photoState26={radius:2.15};prefs26.fov=35;p.x=24;p.z=6;"
shot rain "let ride27=spawnCar(23,5,1.45,'#bb4326','sedan');p.car=ride27;p.x=23;p.z=5;day=17;weather='RAIN';sky19.cloud=.28;elapsed=.75;camYaw=1.45;cameraMode='FIRST';ride27.steer=.36;ride27.speed=22;ride27.rpm13=4150;ride27.gear13=3;"
shot beach "p.x=274;p.z=0;day=14;camYaw=1.57;camPitch=-.15;"
