// Local geometry, in metres. Positive Z faces the street.
 case 8: case 9: case 10:{
  box(0,0,0,3.9,.36,.76,ink);box(0,.36,-.34,3.9,2.38,.075,0x674631);
  box(0,2.74,0,4,.13,.93,teal);
  for(double x:{-1.9,1.9})box(x,.36,0,.085,2.38,.76,brass);
  box(0,2.69,0,3.6,.05,.23,0xffedbd);
  if(p.kind==9){
   box(0,2.36,0,3.76,.04,.04,brass);
   for(int i=-2;i<=2;i++){
    double x=i*.72;auto dye=i%2?0xbd543b:0x50789a;
    box(x,2.12,0,.025,.25,.025,brass);
    box(x,1.19,0,.43,.92,.19,dye);
    for(double s:{-1.,1.})box(x+s*.274,1.76,0,.13,.32,.16,dye);
    box(x,2.06,.1,.16,.05,.02,cream);
   }
  }else for(int j=0;j<4;j++){
   double y=.45+j*.54;box(0,y-.045,0,3.74,.045,.57,wood);
   if(p.kind==8)for(int i=0;i<31;i++){
    double x=-1.72+i*.114,h=.26+.021*((i*7+j*3)%9);
    unsigned colors[]={0x236668,0xb25239,0xd2ae6a,0x394362,0xe5d7b9};
    box(x,y,0,.104,h,.31,colors[(i*i+j+i/3)%5]);
    box(x,y+h-.07,.158,.082,.018,.009,cream);
   }else for(int i=-2;i<=2;i++){
    double x=.71*i;auto dye=(i+j)%2?0xb54429:0x284965;
    box(x,y,0,.45,.046,.18,cream);box(x,y+.046,0,.41,.085,.17,dye);
    box(x-.11,y+.131,0,.19,.093,.17,dye);
    for(int k=0;k<3;k++)box(x+.042*k,y+.131,0,.016,.01,.145,cream);
   }
  }break;
 }
 case 11:{
  double x=0,z=0;
  for(int i=0;i<13;i++){
   double u=x+.29,v=z+.14*std::sin(p.x+i*4.);
   face({x,0,z},{x,0,z+.029},{u,0,v+.019},{u,0,v},0x262729);
   x=u;z=v;
   double r=.012+.024*std::abs(std::sin(i*7.));
   box(x,.001,z+.4*std::cos(i*3.),r,r*.68,r,i%2?0x716454:0x544f4a);
  }
  box(.65,.002,.28,.16,.006,.095,0xcac0a8);break;
 }
 case 12:{
  int levels=int(p.w);
  for(int j=0;j<levels;j++){
   double y=3.5*j,r=7.9-2.4*j/levels,a=.055*j;
   for(int k=0;k<12;k++){
    double b=a+k*.5235987756,c=b+.5235987756;
    face(radial(b,y,r),radial(b,y+3.22,r),radial(c,y+3.22,r),radial(c,y,r),
         (k+3*j)%11?0x36556b:0xdab77e);
    face(radial(b,y+3.22,r),radial(b+.055,y+3.5,r-2.4/levels),
         radial(c+.055,y+3.5,r-2.4/levels),radial(c,y+3.22,r),0x9facb2);
   }
  }
  ring(levels*3.5,levels*3.5+3,5.5,.02,teal);break;
 }
 case 13:{
  // Continuous elevated viaduct along the north arterial.
  box(0,0,0,10.04,1.1,12,0x777e81);
  for(double s:{-1.,1.}){
   box(0,1.1,s*5.81,10,.89,.29,0xadb7b9);
   box(0,1.99,s*5.81,10,.07,.32,teal);
  }
  box(0,1.1,0,5,.02,.14,cream);
  if(p.w>0){for(double s:{-1.,1.})box(0,-13,s*9.8,1.2,13,1.2,0x858889);box(0,-1,0,2,1,21,0x858889);}
  break;
 }
