#!/bin/bash
# Run from the repository root. Pass a pristine Web 16 dist directory.
set -eu
origin=${1:?Original asset directory required}
for f in city-ambience engine-loop crosswind-radio;do
  rate=28k
  if [ "$f" = crosswind-radio ];then rate=40k;fi
  ffmpeg -loglevel error -y -i "$origin/$f.mp3" -vn -ac 1 -ar 22050 -c:a aac -b:a "$rate" -movflags +faststart -map_metadata -1 "dist/$f.m4a"
done
node - "$origin" <<'JS'
const sharp=require('sharp');
const root=process.argv[2];
(async()=>{
 await sharp(root+'/bay.svg').resize(1400).webp({quality:83,effort:6}).toFile('dist/bay.webp');
 for(const size of [192,512])await sharp(root+'/icon-'+size+'.png').png({palette:true,colours:96,effort:10}).toFile('dist/icon-'+size+'.png');
})().catch(e=>{console.error(e);process.exitCode=1})
JS
