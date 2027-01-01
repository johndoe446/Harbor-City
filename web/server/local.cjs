'use strict';
const {randomBytes}=require('node:crypto');
const start=require('./run.cjs');
const code=randomBytes(12).toString('base64url');
const app=start({host:'127.0.0.1',port:8080,dbFile:'harbor.sqlite',code});
app.server.once('listening',()=>console.log('Harbor City · http://127.0.0.1:8080 · Local invite',code));
for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>app.close());
